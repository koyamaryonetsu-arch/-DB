/**
 * 客先への通知メール（TOHO の要望④・2026-11-16）
 *
 * しくみ:
 *  ・菱熱がアプリで案件を動かすと（内容を書いた・作業開始日を入れた・見積書や作業申請書を付けた）、
 *    Supabase に「通知の予定」(case_mail_events) が積まれる（SETUP_CASE_MAIL.sql のしくみ）。
 *    メール・LINE の取り込み（AI）や客先がメモを直した時は積まれないので、返信がまた通知を呼ぶ「ループ」にならない。
 *  ・5分ごとにこのファイルの sendCaseMails が動き、最後の予定から5分たった案件を、案件ごとに1通にまとめて送る。
 *    送り主は、このスクリプトを動かしている Gmail（小山さんのアドレス）。返信も同じ Gmail に届く。
 *  ・宛先: その案件の劇場のアドレス（必ず）＋ 案件の「TOHOシネマズ担当者」と同じ担当者名のアドレス（必ず）＋ ベルを ON にした人。
 *    菱熱（@ryonetsu.com / @ryonetsu-ai.com）には送らない（LINE の通知があるため）。
 *  ・設定（アプリの「🗂 マスター編集 → 📨 メール通知」で切り替え。app_settings の case_mail）:
 *      mode = 'test'（テスト: 全部の案件を、テストの宛先 test_to だけに送る。本文の頭に本番の宛先。客先には送らない）/ 'live'（本番: 全部の案件）/ 'off'（送らない）
 *      sender = 送り主にしたいアドレス（例 tc-hvac-desk@ryonetsu.com）。Gmail の「他のアドレスからメールを送信」に登録・確認が済んでいれば
 *               そのアドレスで送る。まだなら、このスクリプトを動かしている Gmail のアドレスで送る。
 *    実際に使ったアドレス・別名が使えるか・最後に送った時刻は app_settings の case_mail_status に残す（アプリの画面に出す）。
 *    送らなかった予定は「送らない」と記録して消化する（あとで本番にした時にまとめて飛ばないように）。
 *  ・本文（2026-11-24〜）: 内容の全文は載せない。AI（Sonnet 5.5）が「どんな案件か」と「今回変わったこと」（直す前の内容と比べる）を書き、
 *    案件のページの URL（?case=）と「返信はこのメールで」を付ける。AI が使えない時は短い形で送る。直す前の内容は SETUP_CASE_MAIL_DIFF.sql で残す。
 *  ・送ったメールは案件の「メールの記録」(case_mail_log) に残す。客先の返信は Code.gs の取り込みが記録に残し、案件の更新にも使う。
 *
 * 有効にする: Supabase で SETUP_CASE_MAIL.sql → このファイルを貼る → setupCaseMailTrigger() を1回だけ実行（5分ごとのトリガーを作る）。
 * ※ Code.gs と同じプロジェクトに置く（cfg_ / SUPABASE_URL_ を使う）。
 */

var CASE_MAIL_QUIET_MS = 5 * 60 * 1000;       // 最後の予定から5分たったら送る（続けて直した分をまとめる）
var CASE_MAIL_MAX_WAIT_MS = 30 * 60 * 1000;   // 直し続けていても、最初の予定から30分たったら送る
var CASE_MAIL_MAX_ATTACH = 20 * 1024 * 1024;  // 添付の合計の上限（Gmail は 25MB まで）
var CASE_MAIL_TAG_RE = /\[案件#([0-9a-f]{8})\]/i;   // 2026-11-24 までの件名の印（前に送ったメールへの返信を読むために残す）
var CASE_MAIL_FOOTER = '※ このメールは菱熱工業の案件管理から自動でお送りしています。';   // 2026-11-24 までの最後の一文（同上）
var CASE_MAIL_SENDER_NAME = '菱熱工業';
var CASE_MAIL_MINE_UNKNOWN = 'このスクリプトを動かしている Gmail（最初の通知メールを送ると、アドレスが出ます）';   // 通知メールの差出人の名前（自分の通知メールを見分ける印にも使う）
// ※ 自分のアドレスは、送った通知メールの差出人から読む（ほかの取り方は Google の許可を新しく取り直す必要があるため）。
//    差出人の名前「菱熱工業」と、決まりの一文で、自分の通知メールを見分ける。
var CASE_MAIL_APP_URL = 'https://cinema-cases.vercel.app';
var CASE_MAIL_KIND_ORDER = { content: 1, work_start: 2, quote: 3, workapp: 4 };
// 通知メールの「案件の内容」「今回変わったこと」を書く AI（2026-11-24 小山さんの決め: Sonnet。Haiku は使わない）
var CASE_MAIL_AI_MODEL = 'claude-sonnet-5-5';

// ===== Supabase（サービスキー） =====
function cmReq_(method, path, body, prefer) {
  var key = cfg_('SUPABASE_SERVICE_ROLE_KEY');
  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY 未設定');
  var opt = { method: method, headers: { apikey: key, Authorization: 'Bearer ' + key }, muteHttpExceptions: true };
  if (prefer) opt.headers.Prefer = prefer;
  if (body !== undefined) { opt.contentType = 'application/json'; opt.payload = JSON.stringify(body); }
  var res = UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/' + path, opt);
  var code = res.getResponseCode();
  if (code >= 300) throw new Error(method + ' ' + path.split('?')[0] + ' (' + code + '): ' + res.getContentText().slice(0, 300));
  var t = res.getContentText();
  if (!t) return null;
  try { return JSON.parse(t); } catch (e) { return null; }
}
function cmGet_(path) { return cmReq_('get', path) || []; }
// 本社の決裁者（notify_prefs の approver。表が無い時は null）
// 決裁者（何人でも・会社ごと。2026-12-08）。approver_company の列が無い時（SETUP_COMPANY_MAIL.sql の前）は TOHO の決裁者として読む
function cmApprovers_() {
  // 本社の人ごとの通知（notify_new・notify_quote・quote_min。2026-12-15）。列が無い時（SETUP_HQ_NOTIFY.sql の前）は今までどおり
  try { return cmGet_('notify_prefs?approver=eq.true&select=email,name,enabled,muted_case_ids,approver_company,notify_new,notify_quote,quote_min'); }
  catch (e0) {
    try { return cmGet_('notify_prefs?approver=eq.true&select=email,name,enabled,muted_case_ids,approver_company'); }
    catch (e) { try { return cmGet_('notify_prefs?approver=eq.true&select=email,name,enabled,muted_case_ids'); } catch (e2) { return []; } }
  }
}
// 会社ごとの設定（app_settings の company_mail）: { mail, approver, amount }。設定が無い会社は OFF（TOHO だけ最初から ON・3万円以上）
var CM_COMPANY_DEFAULT_ = { 'TOHOシネマズ': { mail: true, approver: true, amount: 30000, sender: 'tc-hvac-desk@ryonetsu.com' } };
var CM_COMPANY_MAIL_ = null;
function cmCompanyCfg_(co) {
  if (CM_COMPANY_MAIL_ === null) {
    CM_COMPANY_MAIL_ = {};
    try { var r = cmGet_('app_settings?key=eq.company_mail&select=value'); if (r.length && r[0].value && typeof r[0].value === 'object') CM_COMPANY_MAIL_ = r[0].value; } catch (e) {}
  }
  var v = { mail: false, approver: false, amount: 30000, sender: '' }, d = CM_COMPANY_DEFAULT_[co] || {}, x = CM_COMPANY_MAIL_[co] || {};
  ['mail', 'approver', 'amount', 'sender'].forEach(function (k) { if (k in d) v[k] = d[k]; if (k in x) v[k] = x[k]; });
  v.mail = !!v.mail; v.approver = !!v.approver; v.amount = Number(v.amount) > 0 ? Number(v.amount) : 30000;
  v.sender = String(v.sender || '').trim().toLowerCase();
  return v;
}
// 客先のアドレス（役職つき。role の列が無い時＝SETUP_ADDRESS_BOOK.sql の前は、役職なしで読む）
function cmAccounts_() {
  try { return cmGet_('customer_accounts?select=email,company,theater,person,role'); }
  catch (e) { return cmGet_('customer_accounts?select=email,company,theater,person'); }
}
// 劇場の代表のアドレスか（役職が空か「劇場」。支配人・副支配人・社員には自動では送らない。2026-12-08）
function cmIsTheaterRep_(a) { var r = String((a && a.role) || '').trim(); return !!(a && String(a.theater || '').trim()) && (r === '' || r === '劇場'); }
// その案件で共有した人（通知の画面で菱熱が足した人。表が無い時は空）
function cmExtras_(caseId) { try { return cmGet_('case_mail_extra?case_id=eq.' + cmEnc_(caseId) + '&select=email,name'); } catch (e) { return []; } }
function cmEnc_(s) { return encodeURIComponent(String(s)); }

function caseMailSettings_() {
  try {
    var rows = cmGet_('app_settings?key=eq.case_mail&select=value');
    var v = rows.length ? rows[0].value : null;
    if (v && typeof v === 'object') return {
      mode: String(v.mode || 'test'),
      testTheaters: Array.isArray(v.test_theaters) ? v.test_theaters.map(String) : [],
      testTo: (Array.isArray(v.test_to) ? v.test_to : []).map(function (x) { return String(x).trim().toLowerCase(); }).filter(cmValidEmail_),
      sender: String(v.sender || '').trim().toLowerCase(),
      transport: v.transport === 'smtp' ? 'smtp' : 'gmail'   // 送る方法（2026-12-02）: gmail＝この Gmail から / smtp＝会社のメールサーバーから（アプリの /api/send-mail）
    };
  } catch (e) { Logger.log('通知メールの設定を読めない: ' + e); }
  return { mode: 'test', testTheaters: ['TOHOシネマズ テスト劇場'], testTo: [], sender: '', transport: 'gmail' };
}

// ===== 送り主（別名）と、画面に出す状態 =====
// このスクリプトを動かしている Gmail のアドレス: 送った通知メール（送信済み）の差出人から読む。
// まだ一度も送っていなければ ''（画面には「まだ確認できていません」と出る）
function cmMyAddressFromSent_() {
  try {
    var threads = GmailApp.search('in:sent subject:(菱熱工業) newer_than:60d', 0, 10);
    for (var i = 0; i < threads.length; i++) {
      var ms = threads[i].getMessages();
      for (var j = ms.length - 1; j >= 0; j--) if (caseMailIsOurNotice_(ms[j])) return cmAddrOf_(ms[j].getFrom());
    }
  } catch (e) {}
  return '';
}
// 送り主: 別名が Gmail に登録済みなら別名、まだならこの Gmail（known＝前に確かめたこの Gmail のアドレス）
function cmSender_(settings, known) {
  var aliases = [];
  try { aliases = (GmailApp.getAliases() || []).map(function (a) { return String(a).toLowerCase(); }); } catch (e) {}
  var want = settings.sender || '';
  var ok = !!want && aliases.indexOf(want) !== -1;
  var mine = known || '';
  var used = ok ? want : (mine || CASE_MAIL_MINE_UNKNOWN);
  return { from: ok ? want : '', used: used, mine: mine, want: want, aliasOk: ok, aliases: aliases };
}
function cmSaveStatus_(patch) {
  try {
    var cur = cmGet_('app_settings?key=eq.case_mail_status&select=value');
    var v = Object.assign({}, (cur.length && cur[0].value) || {}, patch, { checked_at: new Date().toISOString() });
    cmReq_('post', 'app_settings?on_conflict=key', { key: 'case_mail_status', value: v, updated_at: new Date().toISOString() }, 'resolution=merge-duplicates,return=minimal');
  } catch (e) { Logger.log('通知メールの状態を残せない: ' + e); }
}
// 送り主の状態を、変わった時か1時間ごとに残す（アプリの「📨 メール通知設定」に、今の送り主として出す）
function cmRefreshStatus_(settings) {
  try {
    var cur = cmGet_('app_settings?key=eq.case_mail_status&select=value');
    var v = (cur.length && cur[0].value) || {};
    var stale = !v.checked_at || (Date.now() - new Date(v.checked_at).getTime()) > 60 * 60 * 1000;
    var mine = v.my_address || (stale ? cmMyAddressFromSent_() : '');
    var s = cmSender_(settings, mine);
    // 会社のメールサーバーから送る時: ログインできるかを1時間ごと（送り方を変えた時はすぐ）に確かめて、画面に出す
    if (settings.transport === 'smtp' && (stale || v.transport !== 'smtp')) {
      var ck = cmSmtpCall_({}, true);
      cmSaveStatus_({ transport: 'smtp', smtp_ok: !!(ck && ck.ok), smtp_from: (ck && ck.from) || '', smtp_error: ck && ck.ok ? '' : ((ck && (ck.error || (ck.notConfigured && '会社のメールサーバーの設定が Vercel にありません'))) || '確かめられませんでした'),
        sender_used: ck && ck.ok ? ck.from : (s.used), mode: settings.mode, my_address: mine });
      return;
    }
    if (settings.transport !== 'smtp' && v.transport === 'smtp') cmSaveStatus_({ transport: 'gmail' });
    if (stale || v.sender_used !== s.used || v.sender_want !== s.want || v.alias_ok !== s.aliasOk || v.mode !== settings.mode || (mine && v.my_address !== mine)) {
      cmSaveStatus_({ sender_used: s.used, sender_want: s.want, alias_ok: s.aliasOk, mode: settings.mode, my_address: mine });
    }
  } catch (e) { Logger.log('通知メールの状態を確かめられない: ' + e); }
}

// ===== 宛先 =====
function cmIsRyonetsu_(email) { return /@ryonetsu(-ai)?\.com$/i.test(String(email || '')); }
function cmValidEmail_(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '')); }
// 担当者名を比べられる形に（空白・敬称を取る）
function cmPersonKey_(s) {
  s = String(s || '');
  try { s = s.normalize('NFKC'); } catch (e) {}
  return s.replace(/[\s　]/g, '').replace(/(さん|様|さま|殿|氏)$/g, '');
}
// 案件の「TOHOシネマズ担当者」（tc_person）と、アカウントの担当者名が同じ人か。
// 「青木」と「青木太郎」のように、片方がもう片方の頭と同じ（2文字以上）なら同じ人とみなす。
function cmPersonMatch_(casePerson, accPerson) {
  var a = cmPersonKey_(casePerson), b = cmPersonKey_(accPerson);
  if (!a || !b) return false;
  if (a === b) return true;
  var shortS = a.length < b.length ? a : b, longS = a.length < b.length ? b : a;
  return shortS.length >= 2 && longS.indexOf(shortS) === 0;
}
// 案件の通知の宛先 → [{ email, why }]
// 宛先: 劇場のアドレス・案件の担当者（その会社の人）・本社の決裁者（見積り3万円以上の TOHO の案件）。ベルは廃止（2026-11-19）
var CM_APPROVER_AMOUNT = 30000;
// 本社の人ごとの通知の設定。列が無い時（SQL の前）は今までどおり（新規も見積りも・会社の金額）
function cmHqFlags_(ap, cfg) {
  if (!('notify_new' in ap)) return { isNew: true, quote: true, min: cfg.amount };
  var m = ap.quote_min;
  return { isNew: !!ap.notify_new, quote: !!ap.notify_quote, min: (m === null || m === undefined || m === '') ? null : Number(m) };
}   // 2026-12-08〜 会社ごとの設定（cmCompanyCfg_）に。設定が無い時の金額
function caseMailRecipients_(c, accounts, approvers, extras, evs) {
  var out = [], seen = {};
  function add(email, why, extra) {
    email = String(email || '').trim().toLowerCase();
    if (!cmValidEmail_(email) || seen[email] || (!extra && cmIsRyonetsu_(email))) return;
    seen[email] = 1; out.push({ email: email, why: why });
  }
  accounts.forEach(function (a) {
    if (a.theater && c.theater && a.theater === c.theater && cmIsTheaterRep_(a)) add(a.email, '劇場');
  });
  // 担当者は、その案件の会社の人だけ（別の会社の同じ名字の人に送らない）
  String(c.tc_person || '').split(/[、,，\/／・]/).forEach(function (p) {
    if (!cmPersonKey_(p)) return;
    accounts.forEach(function (a) {
      if (a.person && (!a.company || a.company === c.company) && cmPersonMatch_(p, a.person)) add(a.email, '担当者');
    });
  });
  // 本社の人（一人ずつ。2026-12-15 小山さん）: 「新規登録」ON の人は新しい案件の登録の時、「見積り提出」ON の人は
  //   見積書を付けた時に 見積り金額（税抜）が その人の金額以上の時だけ（金額が空の人・見積り金額が無い案件には送らない）。
  //   内容の直し・作業開始日・初動報告では送らない。本人が止めた時・止めた案件は送らない。会社の「本社の人に通知する」が OFF なら送らない
  var cfg = cmCompanyCfg_(c.company);
  var isNew = (evs || []).some(function (e) { return e.kind === 'content' && e.detail === 'new'; });
  var quoteEv = (evs || []).some(function (e) { return e.kind === 'quote'; });
  if (cfg.approver && (isNew || quoteEv)) {
    (approvers || []).forEach(function (ap) {
      if (!ap || !ap.email || (ap.approver_company || 'TOHOシネマズ') !== c.company || ap.enabled === false) return;
      var muted = Array.isArray(ap.muted_case_ids) ? ap.muted_case_ids.map(String) : [];
      if (muted.indexOf(String(c.id)) !== -1) return;
      var f = cmHqFlags_(ap, cfg);
      if (isNew && f.isNew) { add(ap.email, '本社・新規登録'); return; }
      var amt = c.estimate_amount;
      if (quoteEv && f.quote && f.min !== null && amt !== null && amt !== undefined && amt !== '' && Number(amt) >= f.min) add(ap.email, '本社・見積り' + f.min + '円以上');
    });
  }
  // その案件で共有した人（菱熱のアドレスでも送る）
  (extras || []).forEach(function (x) { add(x.email, 'この案件で共有', true); });
  return out;
}

// ===== 文面 =====
function cmShortTheater_(name) {
  try {
    var rows = cmGet_('theaters?name=eq.' + cmEnc_(name) + '&select=short_name');
    if (rows.length && rows[0].short_name) return String(rows[0].short_name);
  } catch (e) {}
  return String(name || '').replace(/^(TOHOシネマズ|109シネマズ|ユナイテッド・?シネマ|イオンシネマ|MOVIX|コロナシネマワールド|グランドシネマサンシャイン|シネマサンシャイン)\s*/, '') || String(name || '');
}
function cmFmtDate_(d) {
  if (!d) return '';
  var m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? (Number(m[1]) + '年' + Number(m[2]) + '月' + Number(m[3]) + '日') : String(d);
}
function caseMailSubject_(c, shortName) {
  var what = String(c.title || '').trim() || String(c.category || '').trim() || 'ご依頼の件';
  return '【菱熱工業】' + shortName + ' ' + what + ' のお知らせ';   // 2026-11-24〜 [案件#…] は付けない（返信は送ったスレッドで案件を見分ける）
}
// 作業申請書の行: 調査・作業ごとに、日時・場所・内容・人数を細かく書く。申請不要の時は理由を書く
function cmWorkappLines_(f) {
  var m = f.meta || {}, a = m.answers || {}, w = a.work || {};
  var pp = m.purpose === 'survey' ? '調査' : '作業';
  if (f.status === 'skip') {
    return ['　・' + (m.for_date ? cmFmtDateW_(m.for_date) + 'の' : '') + pp + 'は、作業申請書の提出は不要です' + (m.skip_reason ? '（理由: ' + m.skip_reason + '）' : '') + '。'];
  }
  var out = ['　・' + (m.purpose === 'survey' ? '調査の' : '') + '作業申請書を添付します（' + f.name + '）' + (f.attached ? '' : ' ※大きいため添付できませんでした。担当よりお送りします。')];
  var when = cmFmtWhen_(w.start_date || m.for_date, w.start_time, w.end_date, w.end_time);
  if (when) out.push('　　' + pp + '日時: ' + when);
  if (w.place) out.push('　　作業場所: ' + w.place);
  if (w.content) out.push('　　作業内容: ' + w.content);
  if (a.headcount) out.push('　　作業人数: ' + a.headcount + '名');
  return out;
}
// 2026年11月25日（火）
function cmFmtDateW_(d) {
  var m = String(d || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return String(d || '');
  var wd = ['日', '月', '火', '水', '木', '金', '土'][new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getDay()];
  return Number(m[1]) + '年' + Number(m[2]) + '月' + Number(m[3]) + '日（' + wd + '）';
}
// 2026年11月25日（火）8:00〜10:00 ／ 日をまたぐ時は 2026年11月25日（火）22:00〜11月26日（水）6:00
function cmFmtWhen_(sd, st, ed, et) {
  if (!sd) return '';
  var tm = function (t) { var x = String(t || '').match(/^(\d{1,2}):(\d{2})/); return x ? Number(x[1]) + ':' + x[2] : ''; };
  var s = cmFmtDateW_(sd) + (tm(st) ? tm(st) : '');
  var sameDay = !ed || ed === sd;
  var e = sameDay ? tm(et) : cmFmtDateW_(ed).replace(/^\d+年/, '') + (tm(et) ? tm(et) : '');
  return s + (e ? '〜' + e : '');
}
// 案件のページ（ログインすると、その案件が開く）
function caseMailCaseUrl_(c) { return CASE_MAIL_APP_URL + '/?case=' + encodeURIComponent(String(c.id)); }

// AI（Sonnet）に「どんな案件か」と「今回変わったこと」を書いてもらう（2026-11-24）。
// 使えない時（キーが無い・失敗・断られた）は null を返し、AI なしの短い形で送る（Haiku などほかのモデルではやり直さない）
function cmAiNotice_(c, isNew, oldContent, contentChanged) {
  var key = '';
  try { key = cfg_('ANTHROPIC_API_KEY'); } catch (e) { key = ''; }
  if (!key) return null;
  var system = [
    'あなたは菱熱工業（映画館の空調設備の修理・点検・工事をする会社）の担当です。映画館の客先へ送る「案件のお知らせメール」の一部を書きます。',
    '答えは JSON で、次の2つです。',
    '・about: この案件で何をするのか（どこの何の不具合・ご依頼に対して、何をする案件か）を1〜2文で。',
    '・changes: 今回のお知らせで新しく分かったこと・変わったこと。「前の内容」と「今の内容」を比べて、増えた所・変わった所だけを、客先に分かる言葉で1〜3項目（各1文）。' +
      '新しく登録した案件の時、内容が変わっていない時（日付・書類のお知らせだけの時）は空の配列。',
    '決まり: です・ます調で、簡潔に。内容に書かれていないことは書かない（推測で足さない）。日付・数・場所は内容のとおりに書く。' +
      '金額、社内の事情、協力会社や業者の名前は書かない。あいさつ・「ご返信ください」・URL はこちらで足すので書かない。'
  ].join('\n');
  var user = JSON.stringify({
    劇場: c.theater || '', 案件名: c.title || '', 種別: c.category || '',
    お知らせの種類: isNew ? '新しく登録した案件' : (contentChanged ? '内容を更新した' : '日付・書類のお知らせ（内容は変わっていない）'),
    前の内容: isNew ? '' : String(oldContent || ''), 今の内容: String(c.content || '')
  });
  var schema = { type: 'object', additionalProperties: false, required: ['about', 'changes'],
    properties: { about: { type: 'string' }, changes: { type: 'array', items: { type: 'string' } } } };
  var body = { model: CASE_MAIL_AI_MODEL, max_tokens: 3000, system: system, messages: [{ role: 'user', content: user }],
    output_config: { effort: 'low', format: { type: 'json_schema', schema: schema } }, fallbacks: 'default' };
  try {
    var res = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-beta': 'server-side-fallback-2026-07-01' },
      payload: JSON.stringify(body)
    });
    if (res.getResponseCode() >= 300) { Logger.log('通知メールの AI に失敗（' + res.getResponseCode() + '）: ' + res.getContentText().slice(0, 300)); return null; }
    var data = JSON.parse(res.getContentText());
    if (data.stop_reason === 'refusal') { Logger.log('通知メールの AI が応答を断りました'); return null; }
    var txt = ''; (data.content || []).forEach(function (b) { if (b && b.type === 'text' && !txt) txt = b.text || ''; });
    var j = JSON.parse(txt);
    var about = String(j.about || '').trim();
    var changes = (Array.isArray(j.changes) ? j.changes : []).map(function (x) { return String(x || '').trim(); }).filter(Boolean).slice(0, 3);
    if (!about && !changes.length) return null;
    return { about: about, changes: changes };
  } catch (e) { Logger.log('通知メールの AI でエラー: ' + e); return null; }
}

// 本文（2026-11-24〜）: 内容の全文は載せない。どんな案件か・今回変わったこと・案件のページの URL・返信はこのメールで
function caseMailBody_(c, events, files, ai) {
  var lines = [];
  lines.push((c.company || '') + ' ご担当者様');
  lines.push('');
  lines.push('いつもお世話になっております。菱熱工業です。');
  lines.push('下記の案件について、お知らせいたします。');
  lines.push('');
  lines.push('■ 劇場: ' + (c.theater || ''));
  if (c.title) lines.push('■ 案件名: ' + c.title);
  if (c.case_no) lines.push('■ 案件番号: ' + ('000' + c.case_no).slice(-4));   // 通し番号（客先には4けた。2026-12-09）
  if (ai && ai.about) lines.push('■ 案件の内容: ' + ai.about);
  lines.push('');
  lines.push('■ 今回のお知らせ:');
  var kinds = {};
  events.forEach(function (e) { kinds[e.kind] = kinds[e.kind] || []; kinds[e.kind].push(e); });
  if (kinds.content) {
    var isNew = kinds.content.some(function (e) { return e.detail === 'new'; });
    if (isNew) lines.push('　・案件を登録しました。');
    else if (ai && ai.changes.length) ai.changes.forEach(function (x) { lines.push('　・' + x); });
    else lines.push('　・案件の内容を更新しました。');
  }
  if (kinds.work_start && c.work_start_date) lines.push('　・作業開始日: ' + cmFmtDate_(c.work_start_date) + (c.work_start_time ? ' ' + String(c.work_start_time).slice(0, 5) : ''));
  files.forEach(function (f) {
    if (f.kind === 'workapp') { cmWorkappLines_(f).forEach(function (l) { lines.push(l); }); return; }
    lines.push('　・見積書を添付します（' + f.name + '）' + (f.attached ? '' : ' ※大きいため添付できませんでした。担当よりお送りします。'));
  });
  lines.push('');
  lines.push('詳しい内容は、案件のページでご確認いただけます（ログインが必要です）。');
  lines.push(caseMailCaseUrl_(c));
  lines.push('');
  lines.push('ご不明な点やご質問は、このメールにそのままご返信ください（案件の記録に残ります）。');
  lines.push('');
  lines.push('菱熱工業株式会社');
  return lines.join('\n');
}

// 会社のメールサーバー（SMTP）から送る: アプリの /api/send-mail を呼ぶ（2026-12-02）。check=true はログインだけ確かめる
var CM_SMTP_MAX_B64_ = 3300000;   // Vercel が受け取れる大きさ（4.5MB）より小さく。添付がこれより大きい時は Gmail で送る
function cmSmtpCall_(payload, check) {
  var key = cfg_('SUPABASE_SERVICE_ROLE_KEY');
  var base = cfg_('APP_API_BASE', 'https://cinema-cases.vercel.app');
  var res = UrlFetchApp.fetch(base + '/api/send-mail' + (check ? '?check=1' : ''), {
    method: 'post', contentType: 'application/json', headers: { 'x-flush-key': key },
    payload: JSON.stringify(payload || {}), muteHttpExceptions: true
  });
  var j = null; try { j = JSON.parse(res.getContentText()); } catch (e) { j = null; }
  // 返事がおかしい（時間切れ など）時は、送れたかどうか分からない（uncertain）。Gmail で送り直さない（2026-12-09 同じメールが何度も届いた）
  if (res.getResponseCode() >= 300 || !j) return { ok: false, uncertain: !check, error: '送る API の返事がおかしい (' + res.getResponseCode() + ')' };
  return j;
}
function cmSendSmtp_(addrs, subject, body, opt, from) {
  var atts = [], size = 0;
  (opt.attachments || []).forEach(function (b) {
    var c = Utilities.base64Encode(b.getBytes()); size += c.length;
    atts.push({ filename: b.getName(), contentType: b.getContentType() || 'application/octet-stream', content: c });
  });
  if (size > CM_SMTP_MAX_B64_) return { ok: false, error: '添付が大きいので会社のメールサーバーでは送れない（' + Math.round(size / 1048576 * 10) / 10 + 'MB）' };
  var payload = { to: String(addrs).split(',').map(function (x) { return x.trim(); }).filter(Boolean), subject: subject, text: body, fromName: opt.name || CASE_MAIL_SENDER_NAME, attachments: atts };
  if (from) payload.from = from;
  return cmSmtpCall_(payload);
}
// Gmail の「1日に送れる数」を超えた時のエラーか
function cmIsQuotaError_(e) { return /too many times|Service invoked too many|1 日|limit exceeded|quota/i.test(String(e && e.message || e)); }
function cmTodayJst_() { return Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd'); }
// 今日はもう Gmail で送れない（上限に届いた）か。届いた日は送ろうとしない（下書きを作らない）。次の日に自動で再開
function cmGmailQuotaHitToday_() {
  try { var cur = cmGet_('app_settings?key=eq.case_mail_status&select=value'); return !!(cur.length && cur[0].value && cur[0].value.gmail_quota_hit === cmTodayJst_()); }
  catch (e) { return false; }
}
// 前に送れずに残った通知メールの下書きを消す（通知メール・案内メールの文の目印があるものだけ。普段の下書きは消さない）
var CM_DRAFT_MARKS_ = ['このメールにそのままご返信ください（案件の記録に残ります）', 'これは通知メールのテストの送信です', 'これは初動報告のテストの送信です', '空調サポートリスト」のアカウントをご用意しました', '案件管理アプリのアカウントをご用意しました'];
function cmCleanupDrafts_() {
  var n = 0;
  try {
    GmailApp.getDrafts().forEach(function (d) {
      var m = d.getMessage(), subj = String(m.getSubject() || '');
      if (!/【菱熱工業】/.test(subj)) return;
      var body = String(m.getPlainBody() || '');
      if (!CM_DRAFT_MARKS_.some(function (k) { return body.indexOf(k) !== -1; })) return;
      d.deleteDraft(); n++;
    });
  } catch (e) { Logger.log('通知メールの下書きを片付けられない: ' + e); }
  if (n) Logger.log('残っていた通知メールの下書きを ' + n + ' 件消しました');
  return n;
}

// 送る。settings.transport＝'smtp' の時は会社のメールサーバーから。できなかった時（設定なし・ログインできない・添付が大きい）は、この Gmail から送る（通知を落とさない）
// 送る時の設定: 送り主は会社ごと（2026-12-08）。会社のメールサーバーの時は API に渡す（companyFrom）。
//   Gmail から送る時は、その Gmail に「他のアドレス」として登録してあれば、そのアドレス。無ければ前の決まり（全体の送り主）
function cmSendOpt_(c, settings, blobs) {
  var snd = cmSender_(settings, '');
  var opt = { name: CASE_MAIL_SENDER_NAME };
  if (blobs) opt.attachments = blobs;
  var cf = cmCompanyCfg_(c.company).sender;
  if (cf) { opt.companyFrom = cf; if ((snd.aliases || []).indexOf(cf) !== -1) opt.from = cf; }
  if (!opt.from && snd.from) opt.from = snd.from;
  return opt;
}
function cmSend_(addrs, subject, body, opt, settings) {
  var companyFrom = opt && opt.companyFrom; if (opt) delete opt.companyFrom;   // Gmail に知らない項目を渡さない
  if (settings && settings.transport === 'smtp') {
    var r1 = null;
    try { r1 = cmSendSmtp_(addrs, subject, body, opt, companyFrom); } catch (e) { r1 = { ok: false, uncertain: true, error: String(e) }; }   // 時間切れなど＝送れたか分からない
    if (r1 && r1.ok) {
      cmSaveStatus_({ transport: 'smtp', smtp_ok: true, smtp_from: r1.from || '', smtp_error: '' });
      return { messageId: r1.messageId || '', threadId: '', from: r1.from || '', via: 'smtp', duplicate: !!r1.duplicate };   // duplicate＝同じメールを今日もう送った（送っていない）
    }
    // アプリが「止めている」「送りすぎ」「調べられない」で断った時は、Gmail でも送らない（2026-12-10）
    if (r1 && (r1.stopped || r1.capped)) throw new Error('会社のメールサーバーが送らなかった: ' + (r1.error || ''));
    if (r1 && r1.uncertain) {
      // 会社のメールサーバーで送れた後に返事が来なかったかもしれない。Gmail で送り直すと2通になる・エラーで印が付かないと5分ごとにくり返すので、「送った（たぶん）」にする
      Logger.log('会社のメールサーバーの返事がない（送れたか分からないので、送り直さない）: ' + r1.error);
      cmSaveStatus_({ transport: 'smtp', smtp_ok: false, smtp_error: '返事がない（送れたか分からない）: ' + r1.error, smtp_fallback_at: new Date().toISOString() });
      return { messageId: '', threadId: '', from: companyFrom || '', via: 'smtp', uncertain: true };
    }
    var why = (r1 && (r1.error || (r1.notConfigured && '会社のメールサーバーの設定が Vercel にありません'))) || '不明';
    Logger.log('会社のメールサーバーで送れなかったので Gmail で送る: ' + why);
    cmSaveStatus_({ transport: 'smtp', smtp_ok: false, smtp_error: why, smtp_fallback_at: new Date().toISOString() });
  }
  if (cmGmailQuotaHitToday_()) throw new Error('Gmail の1日に送れる数を超えたので、今日は送りません（明日また送ります）');
  if (cmHourlyCapHit_(addrs)) throw new Error('1時間に ' + CM_HOURLY_CAP_ + ' 通を超えるので送りません（同じ人に送りすぎ）');
  return cmSendGmail_(addrs, subject, body, opt);
}
// この Gmail から送る（下書きを作って送る＝送ったメールとスレッドの id が分かる。返信がどの案件か、送ったスレッドで見分けるため。2026-11-24）
function cmSendGmail_(addrs, subject, body, opt) {
  // 送れなかった時（1日に送れる数を超えた など）は、作った下書きを消す（前は下書きだけ残って、5分ごとに増えていた。2026-12-04）
  var draft = GmailApp.createDraft(addrs, subject, body, opt), msg;
  try { msg = draft.send(); }
  catch (e) {
    try { draft.deleteDraft(); } catch (e2) { Logger.log('送れなかった下書きを消せない: ' + e2); }
    if (cmIsQuotaError_(e)) cmSaveStatus_({ gmail_quota_hit: cmTodayJst_() });
    throw e;
  }
  var r = { messageId: '', threadId: '', from: '', via: 'gmail' };
  try { r.messageId = msg.getId(); r.threadId = msg.getThread().getId(); r.from = cmAddrOf_(msg.getFrom()); } catch (e) { Logger.log('送ったメールの id を読めない: ' + e); }
  return r;
}
// 送った通知メールの記録（case_mail_log）。thread_id 列が無い時（SETUP_CASE_MAIL_THREAD.sql の前）は、その列を外して残す
function cmLogOut_(row) {
  try { cmReq_('post', 'case_mail_log', row, 'return=minimal'); }
  catch (e) {
    if (/thread_id/.test(String(e))) { var r2 = Object.assign({}, row); delete r2.thread_id; try { cmReq_('post', 'case_mail_log', r2, 'return=minimal'); return; } catch (e2) { e = e2; } }
    Logger.log('メールの記録に失敗: ' + e);
  }
}

// ===== 試し: 通知メールの見本を、テストの宛先だけに1通ずつ送る（2026-11-24） =====
// GAS のエディタで1回だけ実行する。案件のデータは変えない・メールの記録にも残さない・客先には送らない。
// 見本に使う案件: CASE_MAIL_SAMPLE_CASE_ID があればその案件、無ければ TOHO の案件で、内容が2行以上あって新しく直したもの
var CASE_MAIL_SAMPLE_CASE_ID = '';
function sendCaseMailSamples() {
  var settings = caseMailSettings_();
  if (!settings.testTo.length) { Logger.log('テストの宛先が未設定です（アプリの「マスター編集 → メール通知」で入れてください）'); return; }
  var sel = 'select=id,company,theater,title,category,content,tc_person,work_start_date,work_start_time,estimate_amount';
  var rows = CASE_MAIL_SAMPLE_CASE_ID ? cmGet_('cases?id=eq.' + cmEnc_(CASE_MAIL_SAMPLE_CASE_ID) + '&' + sel)
    : cmGet_('cases?company=eq.' + cmEnc_('TOHOシネマズ') + '&content=not.is.null&' + sel + '&order=updated_at.desc&limit=30');
  var c = rows.filter(function (r) { return r.title && String(r.content || '').split(/\r?\n/).filter(function (l) { return l.trim(); }).length >= 2; })[0] || rows[0];
  if (!c) { Logger.log('見本に使う案件がありません'); return; }
  var tz = 'Asia/Tokyo', day = function (n) { return Utilities.formatDate(new Date(Date.now() + n * 86400000), tz, 'yyyy-MM-dd'); };
  var ws = c.work_start_date || day(14);
  var cs = Object.assign({}, c, { work_start_date: ws });
  var lines = String(c.content || '').split(/\r?\n/);
  var before = lines.slice(0, Math.max(1, lines.length - 1)).join('\n');   // 最後の1行を足した、という見立て
  var short = cmShortTheater_(c.theater);
  var yy = Utilities.formatDate(new Date(), tz, 'yyMMdd'), md = String(ws).slice(5, 7) + String(ws).slice(8, 10);
  var S = [
    ['①新しく登録した時', [{ kind: 'content', detail: 'new' }], [], true, ''],
    ['②内容を更新した時', [{ kind: 'content', detail: '' }], [], false, before],
    ['③作業開始日を入れた時', [{ kind: 'work_start' }], [], false, null],
    ['④見積書を付けた時', [{ kind: 'quote' }], [{ kind: 'quote', name: '【' + short + '】' + yy + '_御見積書_菱熱工業.pdf', attached: true }], false, null],
    ['⑤作業申請書を付けた時', [{ kind: 'workapp' }], [{ kind: 'workapp', name: '【' + short + '】' + yy + '_作業申請書_' + md + '_菱熱工業.pdf', attached: true, status: 'final',
      meta: { purpose: 'work', for_date: ws, answers: { work: { start_date: ws, start_time: '22:00', end_date: ws, end_time: '23:30', place: '屋上 機械置場', content: c.title || '' }, headcount: 3 } } }], false, null],
    ['⑥作業申請書は申請不要の時', [{ kind: 'workapp' }], [{ kind: 'workapp', name: '', status: 'skip', meta: { purpose: 'survey', for_date: ws, skip_reason: '目視の確認だけで工具を使わないため' } }], false, null]
  ];
  var realTo = caseMailRecipients_(c, cmAccounts_(), cmApprovers_(), cmExtras_(c.id));
  var addrs = settings.testTo.join(','), snd = cmSender_(settings, ''), n = 0;
  S.forEach(function (x) {
    var ai = cmAiNotice_(cs, x[3], x[4] || '', x[1][0].kind === 'content' && !x[3]);
    var body = '【テスト】通知メールの見本です（' + x[0] + '）。客先には送っていません。見本のため、書類は付けていません。\n本番なら、次の宛先に届きます: ' +
      (realTo.length ? realTo.map(function (r) { return r.email + '（' + r.why + '）'; }).join('、') : '（まだ登録されていません）') +
      '\n────────────────\n\n' + caseMailBody_(cs, x[1], x[2], ai);
    var opt = { name: CASE_MAIL_SENDER_NAME }; if (snd.from) opt.from = snd.from;
    GmailApp.sendEmail(addrs, '【テスト・見本' + x[0].slice(0, 1) + '】' + caseMailSubject_(c, short), body, opt);
    n++; Utilities.sleep(1500);
  });
  Logger.log('通知メールの見本を ' + n + ' 通、テストの宛先（' + addrs + '）に送りました。見本の案件: ' + short + ' ' + (c.title || '') + '（' + c.id + '）');
}

// ===== 送る（5分ごと） =====
function sendCaseMails() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    var settings = caseMailSettings_();
    cmRefreshStatus_(settings);
    cmCleanupDrafts_();
    try { sendAccountGuides_(settings); } catch (eg) { Logger.log('ログインの案内メールでエラー: ' + eg); }
    var open;
    try { open = cmGet_('case_mail_events?sent_at=is.null&select=id,case_id,kind,detail,old_content,note,created_at&order=created_at.asc&limit=500'); }
    catch (e) { open = cmGet_('case_mail_events?sent_at=is.null&select=id,case_id,kind,detail,note,created_at&order=created_at.asc&limit=500'); }   // SETUP_CASE_MAIL_DIFF.sql の前
    if (!open.length) return;
    // 初動報告（アプリの「📣 初動報告」で書いた文）は、まとめずにすぐ送る
    var reports = open.filter(function (e) { return e.kind === 'initial_report'; });
    reports.forEach(function (e) {
      try { sendInitialReport_(e, settings); } catch (err) { Logger.log('初動報告メール（案件 ' + e.case_id + '）でエラー: ' + err); cmFailEvents_([e], err); }
    });
    open = open.filter(function (e) { return e.kind !== 'initial_report'; });
    var byCase = {};
    open.forEach(function (e) { (byCase[e.case_id] = byCase[e.case_id] || []).push(e); });
    var now = Date.now(), nSent = 0, nSkip = 0;
    Object.keys(byCase).forEach(function (caseId) {
      var evs = byCase[caseId];
      var first = new Date(evs[0].created_at).getTime(), last = new Date(evs[evs.length - 1].created_at).getTime();
      if (now - last < CASE_MAIL_QUIET_MS && now - first < CASE_MAIL_MAX_WAIT_MS) return;   // まだ直している途中かも
      try {
        var r = sendOneCaseMail_(caseId, evs, settings);
        if (r === 'sent') nSent++; else nSkip++;
      } catch (e) {
        Logger.log('通知メール（案件 ' + caseId + '）でエラー: ' + e);   // 印を付けない＝次の回にもう一度（3回まで）
        cmFailEvents_(evs, e);
      }
    });
    if (nSent || nSkip) Logger.log('通知メール: 送った ' + nSent + ' 件 / 送らなかった ' + nSkip + ' 件（モード: ' + settings.mode + '）');
  } catch (e) {
    Logger.log('sendCaseMails error: ' + e);
  } finally {
    lock.releaseLock();
  }
}

// 初動対応・区分判定の報告メール（件名・本文はアプリで作った文。宛先・試しモードは通知メールと同じ決まり）
// ===== 客先のログインの案内メール（2026-12-03）: アプリの客先アカウントで「✉」「まとめて作る」の後に入る予定を送る =====
//  パスワードは書かない（菱熱工業の担当から伝える）。通知メールのテスト中でも、その本人に送る（テストの宛先では入れないため）
function cmAccountGuideBody_(row) {
  var th = String(row.theater || '').trim(), co = String(row.company || '').trim();
  var place = th ? cmShortTheater_(th) : (co || '');
  return [
    (th ? (co || '') + ' ' + place : (co || '')) + ' ご担当者様',
    '',
    'いつもお世話になっております。菱熱工業株式会社です。',
    '空調などの設備の案件の進み具合をご覧いただける「空調サポートリスト」のアカウントをご用意しました。',
    '',
    '■ アプリの URL',
    CASE_MAIL_APP_URL + '/',
    '■ ログインのメールアドレス',
    String(row.email || ''),
    '■ パスワード',
    '菱熱工業の担当より、別にお知らせします。',
    '',
    th ? ('ログインすると、' + place + 'の案件だけが表示されます。') : 'ログインすると、貴社の案件が表示されます。',
    '案件ごとの「メモ」にご記入いただくと、菱熱工業に届きます。',
    'ご不明な点は、このメールにそのままご返信ください。',
    '',
    '菱熱工業株式会社'
  ].join('\n');
}
function sendAccountGuides_(settings) {
  var rows;
  try { rows = cmGet_('account_mail_queue?sent_at=is.null&select=id,email,theater,company&order=created_at.asc&limit=30'); } catch (e) { return; }   // 表が無い（SETUP_ACCOUNT_INVITE.sql の前）
  rows.forEach(function (r) {
    if (!cmValidEmail_(r.email)) { cmReq_('patch', 'account_mail_queue?id=eq.' + cmEnc_(r.id), { sent_at: new Date().toISOString(), note: 'アドレスの形が違う' }, 'return=minimal'); return; }
    var subject = '【菱熱工業】空調サポートリストのご案内';
    var sent = cmSend_(String(r.email).toLowerCase(), subject, cmAccountGuideBody_(r), { name: CASE_MAIL_SENDER_NAME }, settings);
    cmReq_('patch', 'account_mail_queue?id=eq.' + cmEnc_(r.id), { sent_at: new Date().toISOString(), note: '送った（' + (sent.via || 'gmail') + '）' }, 'return=minimal');
    Logger.log('ログインの案内メールを送った: ' + r.email);
  });
}
function sendInitialReport_(ev, settings) {
  var d = {}; try { d = JSON.parse(ev.detail || '{}'); } catch (e) { d = {}; }
  var rows = cmGet_('cases?id=eq.' + cmEnc_(ev.case_id) + '&select=id,company,theater,tc_person,estimate_amount,category');
  if (!rows.length) { cmMarkEvents_([ev], '案件が見つからない（消された）'); return 'skip'; }
  var c = rows[0];
  if (cmIsMemoCase_(c)) { cmMarkEvents_([ev], '種別がメモ（社内だけの案件）のため送らない'); return 'skip'; }
  if (settings.mode === 'off') { cmMarkEvents_([ev], '通知メールは止めている'); return 'skip'; }
  if (!cmCompanyCfg_(c.company).mail) { cmMarkEvents_([ev], (c.company || '会社なし') + ' は通知メールを送らない設定'); return 'skip'; }
  // テスト中（2026-11-20〜）: 全部の案件を、テストの宛先だけに送る（客先には送らない）
  var realTo = caseMailRecipients_(c, cmAccounts_(), cmApprovers_(), cmExtras_(c.id));
  var to = realTo, isTrial = settings.mode !== 'live';
  if (isTrial) {
    if (!settings.testTo.length) { cmMarkEvents_([ev], 'テスト中: テストの宛先が未設定のため送らず'); return 'skip'; }
    to = settings.testTo.map(function (e) { return { email: e, why: 'テストの宛先' }; });
  } else if (!to.length) { cmMarkEvents_([ev], '宛先なし（劇場・担当者・決裁者のアドレスが未登録）'); return 'skip'; }
  var subject = (isTrial ? '【テスト】' : '') + String(d.subject || '【菱熱工業】初動対応・区分判定のご報告').replace(/\s*\[案件#[0-9a-f]{8}\]/i, '');   // 2026-11-24〜 [案件#…] は付けない
  var body = String(d.body || '');
  if (isTrial) body = '【テスト】これは初動報告のテストの送信です（客先には送っていません）。\n本番なら、次の宛先に届きます: ' +
    (realTo.length ? realTo.map(function (x) { return x.email + '（' + x.why + '）'; }).join('、') : '（まだ登録されていません）') + '\n────────────────\n\n' + body;
  var addrs = to.map(function (x) { return x.email; }).join(',');
  var snd = cmSender_(settings, '');   // 送ったあとの記録で使う（2026-12-09 これが無くて、送ったあとにエラー→印が付かず5分ごとに送り直していた）
  var opt = cmSendOpt_(c, settings, null);
  var sent = cmSend_(addrs, subject, body, opt, settings);
  cmMarkEvents_([ev], '初動報告を送った: ' + addrs);   // 送ったら、まず印（2026-12-09）
  try {
  var mine = sent.via === 'smtp' ? '' : (sent.from || cmMyAddressFromSent_());
  cmSaveStatus_({ sender_used: sent.via === 'smtp' ? sent.from : (snd.from || mine || CASE_MAIL_MINE_UNKNOWN), sender_want: snd.want, alias_ok: snd.aliasOk, mode: settings.mode, my_address: mine || undefined,
    last_sent_at: new Date().toISOString(), last_to: addrs, last_subject: subject });
  cmLogOut_({ case_id: String(c.id), direction: 'out', to_addrs: addrs, from_addr: CASE_MAIL_SENDER_NAME + ' <' + (sent.via === 'smtp' ? sent.from : (snd.from || mine || '')) + '>',
    subject: subject, body: body, attachments: '', test: isTrial, message_id: sent.messageId || null, thread_id: sent.threadId || null });
  } catch (e) { Logger.log('初動報告を送ったあとの記録でエラー（送り直しはしない）: ' + e); }
  return 'sent';
}

// 歯止め（2026-12-10）: 1人に1時間で CM_HOURLY_CAP_ 通を超えて送らない（送った記録 case_mail_log から数える。調べられない時は送らない）
var CM_HOURLY_CAP_ = 12;
function cmHourlyCapHit_(addrs) {
  try {
    var since = new Date(Date.now() - 3600e3).toISOString();
    var rows = cmGet_('case_mail_log?direction=eq.out&created_at=gte.' + cmEnc_(since) + '&select=to_addrs&limit=1000');
    return String(addrs).toLowerCase().split(/[,\s]+/).filter(Boolean).some(function (e) {
      return rows.filter(function (r) { return String(r.to_addrs || '').toLowerCase().split(/[,\s]+/).indexOf(e) !== -1; }).length >= CM_HOURLY_CAP_;
    });
  } catch (e) { Logger.log('送った数を調べられない（送らない）: ' + e); return true; }
}
// 同じ案件・同じ件名の通知を30分以内に送っていたら送らない（2026-12-10）
function cmSentRecently_(caseId, subject) {
  try {
    var since = new Date(Date.now() - 30 * 60e3).toISOString();
    return cmGet_('case_mail_log?case_id=eq.' + cmEnc_(caseId) + '&direction=eq.out&subject=eq.' + cmEnc_(subject) + '&created_at=gte.' + cmEnc_(since) + '&select=id&limit=1').length > 0;
  } catch (e) { return false; }
}
// 送れなかった回数を予定のメモに数える。3回送れなかったら、もう送らない（同じメールが何度も届くのを止める。2026-12-09）
var CM_MAX_TRIES_ = 3;
function cmFailEvents_(evs, err) {
  try {
    var n = 0;
    evs.forEach(function (e) { var m = String(e.note || '').match(/送れなかった (\d+) 回/); n = Math.max(n, m ? Number(m[1]) : 0); });
    n++;
    var msg = '送れなかった ' + n + ' 回: ' + String(err && err.message || err).slice(0, 200);
    var ids = evs.map(function (e) { return e.id; }).join(',');
    if (n >= CM_MAX_TRIES_) cmReq_('patch', 'case_mail_events?id=in.(' + ids + ')', { sent_at: new Date().toISOString(), note: msg + '（もう送らない）' }, 'return=minimal');
    else cmReq_('patch', 'case_mail_events?id=in.(' + ids + ')', { note: msg }, 'return=minimal');
  } catch (e2) { Logger.log('送れなかった回数を残せない: ' + e2); }
}
// 種別が「メモ」（前の名前「タスク」も）の案件は社内だけ → 客先への通知メールは送らない（2026-12-16 小山さん）
function cmIsMemoCase_(c) { return /^(メモ|タスク)$/.test(String((c && c.category) || '').trim()); }
function cmMarkEvents_(evs, note) {
  var ids = evs.map(function (e) { return e.id; }).join(',');
  cmReq_('patch', 'case_mail_events?id=in.(' + ids + ')', { sent_at: new Date().toISOString(), note: note || '' }, 'return=minimal');
}

function sendOneCaseMail_(caseId, evs, settings) {
  var rows;
  try { rows = cmGet_('cases?id=eq.' + cmEnc_(caseId) + '&select=id,company,theater,title,category,content,tc_person,work_start_date,work_start_time,estimate_amount,case_no'); }
  catch (e) { rows = cmGet_('cases?id=eq.' + cmEnc_(caseId) + '&select=id,company,theater,title,category,content,tc_person,work_start_date,work_start_time,estimate_amount'); }   // 通し番号の列がまだ
  if (!rows.length) { cmMarkEvents_(evs, '案件が見つからない（消された）'); return 'skip'; }
  var c = rows[0];
  if (cmIsMemoCase_(c)) { cmMarkEvents_(evs, '種別がメモ（社内だけの案件）のため送らない'); return 'skip'; }
  if (settings.mode === 'off') { cmMarkEvents_(evs, '通知メールは止めている'); return 'skip'; }
  if (!cmCompanyCfg_(c.company).mail) { cmMarkEvents_(evs, (c.company || '会社なし') + ' は通知メールを送らない設定'); return 'skip'; }
  // テスト中（2026-11-20〜）: 全部の案件を、テストの宛先だけに送る（客先には送らない）

  var accounts = cmAccounts_();
  var realTo = caseMailRecipients_(c, accounts, cmApprovers_(), cmExtras_(c.id), evs);
  var to = realTo;
  var isTrial = settings.mode !== 'live';
  if (isTrial) {
    // 試し: 客先には送らない。テストの宛先だけに送る（本文の頭に、本番ならだれに届くかを書く）
    if (!settings.testTo.length) { cmMarkEvents_(evs, 'テスト中: テストの宛先が未設定のため送らず'); return 'skip'; }
    to = settings.testTo.map(function (e) { return { email: e, why: 'テストの宛先' }; });
  } else if (!to.length) { cmMarkEvents_(evs, '宛先なし（劇場・担当者・決裁者のアドレスが未登録）'); return 'skip'; }

  // 付ける書類（予定に書いてある書類 id。消された書類は付けない）
  var fileIds = evs.filter(function (e) { return (e.kind === 'quote' || e.kind === 'workapp') && e.detail; }).map(function (e) { return e.detail; });
  var files = [], blobs = [], total = 0;
  if (fileIds.length) {
    var fr = cmGet_('case_files?id=in.(' + fileIds.join(',') + ')&deleted_at=is.null&select=id,kind,name,path,mime,size,status,meta&order=created_at.asc');
    fr.forEach(function (f) {
      var item = { kind: f.kind, name: f.name, attached: false, status: f.status || 'final', meta: f.meta || {} };
      if (item.status === 'skip') { files.push(item); return; }   // 申請不要: 付けるファイルは無い（本文に理由を書く）
      try {
        if (total + Number(f.size || 0) <= CASE_MAIL_MAX_ATTACH && f.path) {
          var b = cmDownload_('case-files', f.path);
          if (b) { b.setName(f.name || 'file'); total += b.getBytes().length; if (total <= CASE_MAIL_MAX_ATTACH) { blobs.push(b); item.attached = true; } }
        }
      } catch (e) { Logger.log('書類を読めない（' + f.name + '）: ' + e); }
      files.push(item);
    });
  }
  var evsShown = evs.slice().sort(function (a, b) { return (CASE_MAIL_KIND_ORDER[a.kind] || 9) - (CASE_MAIL_KIND_ORDER[b.kind] || 9); });
  // 書類だけの予定で書類がすべて消されていたら送らない
  var hasOther = evs.some(function (e) { return e.kind === 'content' || e.kind === 'work_start'; });
  if (!hasOther && !files.length) { cmMarkEvents_(evs, '付ける書類が消されていた'); return 'skip'; }

  // ※ 1日に送れる数（Gmail の上限）を超えると sendEmail がエラーになる → 印を付けないので、次の回にもう一度送る
  //   （残りの数を調べる方法は、Google の許可を新しく取り直す必要があるので使わない）

  var subject = (isTrial ? '【テスト】' : '') + caseMailSubject_(c, cmShortTheater_(c.theater));
  // どんな案件か・今回変わったこと（AI）。直す前の内容は、いちばん古い「内容を直した」予定のもの（5分の間に何回直しても、送る前と比べる）
  var cEvs = evs.filter(function (e) { return e.kind === 'content'; });
  var isNewCase = cEvs.some(function (e) { return e.detail === 'new'; });
  var firstEdit = cEvs.filter(function (e) { return e.detail !== 'new' && e.old_content != null; })[0];
  var ai = cmAiNotice_(c, isNewCase, firstEdit ? firstEdit.old_content : '', cEvs.length > 0 && !isNewCase);
  var body = caseMailBody_(c, evsShown, files, ai);
  if (isTrial) {
    body = '【テスト】これは通知メールのテストの送信です（客先には送っていません）。\n本番なら、次の宛先に届きます: ' +
      (realTo.length ? realTo.map(function (x) { return x.email + '（' + x.why + '）'; }).join('、') : '（まだ登録されていません）') +
      '\n────────────────\n\n' + body;
  }
  var addrs = to.map(function (x) { return x.email; }).join(',');
  if (cmSentRecently_(c.id, subject)) { cmMarkEvents_(evs, '同じ案件・同じ件名の通知を30分以内に送ったので送らない'); return 'skip'; }
  var snd = cmSender_(settings, '');   // 送ったあとの記録で使う（2026-12-09 同上）
  var opt = cmSendOpt_(c, settings, blobs);
  var sent = cmSend_(addrs, subject, body, opt, settings);
  // 送ったら、まず「送った」の印（このあとの記録でエラーが出ても、送り直さない。2026-12-09）
  cmMarkEvents_(evs, (sent.duplicate ? '同じメールを今日もう送ったので送らなかった: ' : sent.uncertain ? '送った（たぶん・会社のメールサーバーの返事なし）: ' : '送った: ') + to.map(function (x) { return x.email + '（' + x.why + '）'; }).join(' / '));
  try {
  var mine = sent.via === 'smtp' ? '' : (sent.from || cmMyAddressFromSent_());   // 送ったばかりの通知メールから、この Gmail のアドレスを読む
  snd.used = sent.via === 'smtp' ? sent.from : (snd.from || mine || CASE_MAIL_MINE_UNKNOWN);
  cmSaveStatus_({ sender_used: snd.used, sender_want: snd.want, alias_ok: snd.aliasOk, mode: settings.mode, my_address: mine || undefined,
    last_sent_at: new Date().toISOString(), last_to: addrs, last_subject: subject });
  cmLogOut_({
    case_id: String(c.id), direction: 'out', to_addrs: addrs, from_addr: CASE_MAIL_SENDER_NAME + ' <' + (sent.via === 'smtp' ? sent.from : (snd.from || mine || '')) + '>',
    subject: subject, body: body, attachments: files.filter(function (f) { return f.attached; }).map(function (f) { return f.name; }).join(' / '),
    test: settings.mode !== 'live', message_id: sent.messageId || null, thread_id: sent.threadId || null
  });
  } catch (e) { Logger.log('送ったあとの記録でエラー（送り直しはしない）: ' + e); }
  return 'sent';
}

function cmDownload_(bucket, path) {
  var key = cfg_('SUPABASE_SERVICE_ROLE_KEY');
  var res = UrlFetchApp.fetch(SUPABASE_URL_() + '/storage/v1/object/' + bucket + '/' + String(path).split('/').map(encodeURIComponent).join('/'), {
    method: 'get', headers: { apikey: key, Authorization: 'Bearer ' + key }, muteHttpExceptions: true
  });
  if (res.getResponseCode() >= 300) throw new Error('ダウンロード失敗 (' + res.getResponseCode() + ')');
  return res.getBlob();
}

// ===== 客先からの返信（Code.gs の取り込みから呼ぶ） =====
// 件名の [案件#xxxxxxxx] から案件を探す。見つかれば案件の行を返す
function caseMailCaseOfThread_(th) {
  // 2026-11-24〜: 送った通知メールのスレッドの記録から案件を探す（件名に印が無い）
  try {
    var tid = th.getId && th.getId();
    if (tid) {
      var lr = cmGet_('case_mail_log?thread_id=eq.' + cmEnc_(tid) + '&direction=eq.out&select=case_id&limit=1');
      if (lr.length) return String(lr[0].case_id);
    }
  } catch (e) { /* thread_id 列がまだ無い時は、前の印で探す */ }
  // 会社のメールサーバーから送った通知メール（2026-12-02〜）は、この Gmail に送ったメールが無い。
  //   返信（tc-hvac-desk@ から転送されてくる）の In-Reply-To・References に、送った時の Message-ID が入っているので、それで探す
  try {
    var ids = {};
    th.getMessages().slice(-10).forEach(function (mm) {
      [mm.getHeader('In-Reply-To'), mm.getHeader('References')].forEach(function (h) {
        (String(h || '').match(/<[^<>\s]+>/g) || []).forEach(function (x) { if (/^<cm\./.test(x)) ids[x] = 1; });
      });
    });
    var list = Object.keys(ids);
    if (list.length) {
      var hr = cmGet_('case_mail_log?message_id=in.(' + list.map(function (x) { return '"' + x + '"'; }).map(cmEnc_).join(',') + ')&direction=eq.out&select=case_id&limit=1');
      if (hr.length) return String(hr[0].case_id);
    }
  } catch (e) { Logger.log('返信のヘッダーで案件を探せない: ' + e); }
  var m = String(th.getFirstMessageSubject() || '').match(CASE_MAIL_TAG_RE);
  if (!m) return null;
  var head = m[1].toLowerCase();
  var lo = head.slice(0, 8) + '-0000-0000-0000-000000000000', hi = head.slice(0, 8) + '-ffff-ffff-ffff-ffffffffffff';
  try {
    var rows = cmGet_('cases?id=gte.' + lo + '&id=lte.' + hi + '&select=id&limit=2');
    return rows.length === 1 ? String(rows[0].id) : null;
  } catch (e) { Logger.log('通知メールの案件を探せない: ' + e); return null; }
}
function cmAddrOf_(from) { var m = String(from || '').match(/<([^>]+)>/); return (m ? m[1] : String(from || '')).trim().toLowerCase(); }
// このメールは、こちらが送った通知メールそのものか
//  （差出人の名前が「菱熱工業」で、送った記録に同じメールの id がある。2026-11-24 までのメールは最後の決まりの一文）
var CM_OUT_IDS_ = {};
function caseMailIsOurNotice_(msg) {
  var from = String(msg.getFrom() || '').trim().replace(/^"/, '');
  if (!(from.indexOf(CASE_MAIL_SENDER_NAME + ' <') === 0 || from.indexOf(CASE_MAIL_SENDER_NAME + '" <') === 0)) return false;
  if (String(msg.getPlainBody() || '').indexOf(CASE_MAIL_FOOTER) !== -1) return true;
  var id = ''; try { id = msg.getId(); } catch (e) { id = ''; }
  if (!id) return false;
  if (!(id in CM_OUT_IDS_)) {
    try { CM_OUT_IDS_[id] = cmGet_('case_mail_log?message_id=eq.' + cmEnc_(id) + '&direction=eq.out&select=id&limit=1').length > 0; }
    catch (e) { CM_OUT_IDS_[id] = false; }
  }
  return CM_OUT_IDS_[id];
}
// 返ってきたメール（自分以外から）を案件の記録に残す（同じメールは2回残さない）
function caseMailLogReplies_(th, caseId) {
  var msgs = th.getMessages();
  // 自分のアドレス＝このやり取りの中の、自分の通知メールの差出人
  var mine = {};
  msgs.forEach(function (mm) { if (caseMailIsOurNotice_(mm)) mine[cmAddrOf_(mm.getFrom())] = 1; });
  msgs.forEach(function (mm) {
    var from = String(mm.getFrom() || '');
    var addr = cmAddrOf_(from);
    if (mine[addr] || cmIsRyonetsu_(addr)) return;   // 自分・菱熱のメールは「返ってきたメール」にしない
    try {
      cmReq_('post', 'case_mail_log?on_conflict=message_id', {
        case_id: caseId, direction: 'in', from_addr: from, to_addrs: String(mm.getTo() || ''),
        subject: String(mm.getSubject() || ''), body: String(mm.getPlainBody() || '').slice(0, 20000),
        message_id: mm.getId(), created_at: mm.getDate().toISOString()
      }, 'resolution=ignore-duplicates,return=minimal');
    } catch (e) { Logger.log('返信の記録に失敗: ' + e); }
  });
}

// 通知メールへの返信に「案件登録」のラベルを付ける（Gmail のフィルタに合わない差出人＝テスト用のアドレスなどの返信も取り込むため）
function caseMailLabelReplies_() {
  try {
    var threads = GmailApp.search('subject:(菱熱工業 お知らせ) newer_than:2d -label:' + SRC_LABEL, 0, 20);
    if (!threads.length) return;
    var lbl = getOrCreateLabel_(SRC_LABEL);
    threads.forEach(function (th) {
      if (!caseMailCaseOfThread_(th)) return;   // 送った通知メールのスレッドだけ
      var msgs = th.getMessages();
      if (caseMailIsOurNotice_(msgs[msgs.length - 1])) return;   // まだ返信が無い
      th.addLabel(lbl);
    });
  } catch (e) { Logger.log('通知メールの返信を探せない: ' + e); }
}

// ===== トリガー =====
// 5分ごとに sendCaseMails を動かすトリガーを作る（あれば作り直す）。最初に1回だけ実行する
function setupCaseMailTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'sendCaseMails') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('sendCaseMails').timeBased().everyMinutes(5).create();
  Logger.log('sendCaseMails を5分ごとに動かすトリガーを作りました。');
}

// ===== テスト: 会社のメール（tc-hvac-desk@）から送れるか（2026-12-04・小山さんが頼んだ時だけ実行） =====
//  メール通知設定の「テストの宛先」だけに1通送る。案件・客先には何もしない。Gmail には切り替えない（会社のメールで送れたかを見るため）
function testCompanyMail() {
  var settings = caseMailSettings_();
  if (!settings.testTo.length) throw new Error('テストの宛先がありません（アプリの「📨 メール通知設定」で選んでください）');
  var subject = '【テスト】【菱熱工業】会社のメールから送るテスト';
  var body = '【テスト】これは通知メールのテストの送信です（客先には送っていません）。\n' +
    '差出人が「菱熱工業 <tc-hvac-desk@ryonetsu.com>」になっているか、迷惑メールに入っていないかを確かめてください。\n\n' +
    '送った時刻: ' + Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd HH:mm');
  var r = cmSendSmtp_(settings.testTo.join(','), subject, body, { name: CASE_MAIL_SENDER_NAME });
  if (r && r.ok) {
    cmSaveStatus_({ transport: 'smtp', smtp_ok: true, smtp_from: r.from || '', smtp_error: '' });
    Logger.log('送れました。宛先: ' + settings.testTo.join('、') + ' ／ 差出人: ' + (r.from || '') + ' ／ 送る方法の設定: ' + settings.transport);
  } else {
    Logger.log('送れませんでした: ' + ((r && (r.error || (r.notConfigured && 'Vercel に設定がありません'))) || '不明'));
  }
}
