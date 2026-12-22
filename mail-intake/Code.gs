/**
 * シネマ案件：Gmail → 自動 登録 / 進捗更新（cinema-cases / Supabase）
 *
 * 動作:
 *   1. Gmailの「案件登録」ラベルの新着スレッドを5分毎に読む（スレッド全体＝最初の依頼＋以降の進捗を文脈に）
 *   2. Claude（Sonnet 5.5）がメールから「案件」を1件ずつ取り出す（2026-11 見直し）:
 *      案件＝1つの劇場の、設備の修理・工事・更新・調査・点検・見積りなどの仕事。1通に複数の劇場・別々の仕事があれば1件ずつ。
 *      「全体に確認する」「作業申請書を送る」など誰かのやることは案件にしない（💡 これタスクでは？ に提案）
 *   2.5 添付の見積書（画像/PDF）は、菱熱工業が出した見積書だけを読む（協力会社→菱熱の見積＝原価は使わない）。
 *       金額は税抜（税込しか無ければ÷1.1）。新しい見積書が来たら上書きし、前の金額は社内メモに残す。
 *       一度読んだメールの添付は読み直さない（QUOTE_SEEN）。止める時はスクリプトプロパティ QUOTE_OCR=off
 *   3. 1件ずつ、既存案件と照合（AIが update/new/review を判定。劇場exact→表記ゆれ部分一致→会社単位でフォールバックし
 *      候補を集め、過去のやり取り・関係者(メール)のつながり・対象設備を加味＝別スレッド/時間差/複数人でも拾う）
 *      ※精度最優先。1回目が曖昧(review)なら会社全体の過去案件を集め直して再確認。それでも曖昧なら登録しない。
 *      - update（同一と確信） かつ 進捗/見積添付/日程あり → その案件を UPDATE（見積名/金額/日程/内容追記）
 *      - update だが新情報なし → 重複扱いで登録しない（手動登録を「正」とする）
 *      - review（同一の可能性ありだが不確実） → 「案件登録_要確認」で人の確認へ（あいまいなまま登録しない）
 *      - new（別の新案件と確信） → INSERT（見積添付・日程も反映）
 *   4. INSERT/UPDATE すると既存 Database Webhook (case-created) が発火し LINE 通知
 *   5. 処理済みメールにはラベルを付けて再処理を防止
 *   ※ 案件と判定できないメール(is_case=false/確信度低)のみ「案件登録_要確認」で人の確認へ
 *
 * スクリプトプロパティ:
 *   ANTHROPIC_API_KEY          - Anthropic APIキー
 *   SUPABASE_SERVICE_ROLE_KEY  - Supabase の service_role キー（Settings > API）
 *   SUPABASE_URL               - (任意) 既定 https://hykjpadvbficiiuockhj.supabase.co
 *   ANTHROPIC_MODEL            - (任意) 既定 claude-haiku-5-5（本文の読み取り・内容の要約・劇場情報の抽出。安い最新Haiku）
 *   ANTHROPIC_OCR_MODEL        - (任意) 既定 claude-sonnet-5-5（劇場情報メールの添付など、画像/PDFの読み取り）
 *   ANTHROPIC_DECIDE_MODEL     - (任意) 既定 claude-sonnet-5-5（「新規か既存の続きか」の判断。精度が要なので上位モデル）
 *   ANTHROPIC_INTAKE_MODEL     - (任意) 既定 claude-sonnet-5-5（メールから案件を1件ずつ取り出す。前は Haiku）
 *   QUOTE_OCR                  - (任意) off にすると添付の見積書を読まない
 *
 * 重複を防ぐ仕組み（2026-10 追加）:
 *   (1) メールのやり取り（スレッド）と案件の組み合わせを覚える（スクリプトプロパティ TH_<スレッドID>）。
 *       Gmailのラベルは「1通ごと」に付くため、処理済みのやり取りに返信が来ると、その返信には印が無く
 *       やり取り全体が拾い直されていた。以前は毎回AIが新規/続きを判断し直し、重複登録や
 *       LINEの「新規か更新か」問い合わせが繰り返し出ていた。→ 覚えている案件があれば判断せずにその案件を更新。
 *   (2) 複数の案件をまとめたメール（月次の進捗まとめ・定例会議の議事録・各店まとめての報告）は登録しない。
 *   (3) 新規か続きかの判断は上位モデルが、要約ではなくメール本文も見て行う。
 */

var SRC_LABEL = '案件登録';        // 取込対象（フィルタ/手動で付与）
var DONE_LABEL = '案件登録済';      // 新規登録 完了
var UPD_LABEL = '案件更新済';       // 進捗更新 完了
var SKIP_LABEL = '案件登録_要確認'; // 案件でない / 進捗だが更新先不明
var DUP_LABEL = '案件登録_重複';    // 既存の手動登録と重複（登録せず）
var CONFIRM_LABEL = '案件登録_確認待ち'; // 新規か更新か人に確認中（アプリの「🆕 登録確認」で処理）
var OLD_LABEL = '案件登録_期間外';  // 受信が古いメール（遡り登録しない・再スキャンもしない）
var MULTI_LABEL = '案件登録_まとめ'; // 複数の案件をまとめたメール（月次進捗・議事録など）。1件の案件にしない

// 取込対象にするメールの新しさ（時間）。既定24時間＝「その日その日に届いたメールだけ」を登録する。
// 過去メールを遡って登録しない（古い案件の重複登録・遡り更新を防ぐ）。
function INTAKE_MAX_AGE_HOURS_() { return Number(cfg_('INTAKE_MAX_AGE_HOURS', '24')) || 24; }
// 二重登録の疑い判定: 同じ劇場の「進行中」案件を何日前まで見るか
function DUP_LOOKBACK_DAYS_() { return Number(cfg_('DUP_LOOKBACK_DAYS', '90')) || 90; }
// 二重登録の疑い判定: 内容の類似度しきい値（0〜1。これ以上で「二重の可能性あり」）
function DUP_SIM_THRESHOLD_() { return Number(cfg_('DUP_SIM_THRESHOLD', '0.35')) || 0.35; }

var COMPANY_LIST = ['TOHOシネマズ', '109シネマズ', 'ユナイテッドシネマ', '佐々木興業', 'コロナワールド', 'MOVIX', 'イオンシネマズ', '東急レクリエーション', 'その他'];
// 会社の書き方の決まり（小山さん 2026-11-15）: 冠名・劇場名・正式な社名で書かれていても、会社の一覧の名前にそろえる
//   シネマサンシャイン（映画館の冠）→ 運営会社の 佐々木興業 ／ シネプレックス・CPX（UC の前の冠名）→ ユナイテッドシネマ
//   東急レクリエーション: 109シネマズの劇場の仕事は 109シネマズ、それ以外（ほかの事業部）は 東急レクリエーション（略: 東レク）
var COMPANY_HINT = '会社の決まり: シネマサンシャイン・グランドシネマサンシャインは「佐々木興業」。シネプレックス・CPX は「ユナイテッドシネマ」。' +
  '東急レクリエーションは、109シネマズの劇場の仕事なら「109シネマズ」、劇場以外（ほかの事業部・ビルなど）の仕事なら「東急レクリエーション」。';
var COMPANY_ALIASES_ = [
  [/^(TOHO|東宝)/i, 'TOHOシネマズ'],
  [/^109|^109シネマズ/i, '109シネマズ'],
  [/ユナイテッド[・･\s]*シネマ|シネプレックス|^CPX|^UC/i, 'ユナイテッドシネマ'],
  [/グランドシネマサンシャイン|シネマサンシャイン|^GCS|^CS$|佐々木興業/i, '佐々木興業'],
  [/コロナ/, 'コロナワールド'],
  [/MOVIX|ムービックス|松竹マルチプレックス/i, 'MOVIX'],
  [/イオンシネマ|イオンエンターテイメント/i, 'イオンシネマズ'],
  [/東急レクリエーション|東レク/, '東急レクリエーション']
];
// 種別（2026-12-02 見直し。アプリの lib/categories.mjs と同じ）。メモ（社内のメモ）は AI は選ばない
var CATEGORY_LIST = ['空調更新', 'プロジェクト', '改修', '不具合', '保守', '点検', 'その他'];
var CATEGORY_RENAME_ = { '新規工事': '空調更新', '更新案件': '空調更新', '修理': '不具合', 'メンテナンス': '保守', 'タスク': 'メモ' };
var CATEGORY_RULES_TEXT = [
  '種別の決まり:',
  '・空調更新: 空調機・室外機・熱源（GHP・チラーなど）を入れ替える・新しく付ける工事（空調の更新）。TOHOシネマズのシアター系統の更新はプロジェクト',
  '・プロジェクト: TOHOシネマズの案件で、シアター系統（シアター・スクリーンの空調）の空調更新工事だけ。TOHO 以外の会社には使わない',
  '・改修: 空調更新以外の工事。換気の改善・ダクトや制御の改修・設備の移設や増設など',
  '・不具合: 故障・不具合の修理。冷えない・暖まらない・異音・水漏れ・停止・エラーなど、症状がはっきりしているもの',
  '・保守: 決まった時期の保守・メンテナンス（定期点検・フィルター清掃・保守契約の作業など）',
  '・点検: 不具合の内容がはっきりしておらず「とりあえず見てほしい」という依頼だけ',
  '・その他: 上のどれにも当てはまらないもの（見積りだけ・書類だけ・相談など）'
].join('\n');
// 菱熱工業（受注側）メンバー。R担当者はこのリストの苗字のみ許可（客先担当者との取り違え防止）
var RYONETSU_MEMBERS = ['小山', '細萱', '大和', '山口', '金子', '若山', '伊藤', '藤村', '山本'];
// 菱熱工業メンバー（内部）の差出人ヒント。ここからのメールは進捗報告の可能性が高い
var MEMBER_HINT = '@ryonetsu.com / @ryonetsu-ai.com、および 金子/若山/山口/大和/細萱/小山 などの個人アドレス';
// 菱熱の担当者は、アプリの「🗂 マスター編集」（Supabase の staff 表）の在籍の人を使う。表が無い・読めない時は上の一覧のまま
var MEMBER_EMAILS = {};   // メールアドレス → 苗字（マスターに入れたアドレス）
function refreshMembers_() {
  try {
    var key = cfg_('SUPABASE_SERVICE_ROLE_KEY'); if (!key) return;
    var res = UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/staff?active=eq.true&select=name,email&order=sort_order', {
      method: 'get', headers: { apikey: key, Authorization: 'Bearer ' + key }, muteHttpExceptions: true });
    if (res.getResponseCode() >= 300) return;
    var rows = JSON.parse(res.getContentText()) || [];
    if (!rows.length) return;
    RYONETSU_MEMBERS = rows.map(function (r) { return String(r.name); });
    MEMBER_EMAILS = {};
    rows.forEach(function (r) { if (r.email) MEMBER_EMAILS[String(r.email).toLowerCase()] = String(r.name); });
  } catch (e) { Logger.log('担当者のマスターを読めない（今までの一覧で続ける）: ' + e); }
}
// AI に渡す「菱熱の担当者」の説明（苗字と、分かればメールアドレス）
function membersText_() {
  var em = Object.keys(MEMBER_EMAILS).map(function (k) { return MEMBER_EMAILS[k] + '=' + k; });
  return JSON.stringify(RYONETSU_MEMBERS) + (em.length ? '（メールアドレス: ' + em.join('、') + '）' : '');
}

function cfg_(k, d) {
  var v = PropertiesService.getScriptProperties().getProperty(k);
  return (v === null || v === '') ? (d === undefined ? '' : d) : v;
}
function SUPABASE_URL_() { return cfg_('SUPABASE_URL', 'https://hykjpadvbficiiuockhj.supabase.co'); }
function MODEL_() { return cfg_('ANTHROPIC_MODEL', 'claude-haiku-5-5'); }
// 最新のモデルが使えない時のやり直し用（以前の Haiku）
var PREV_MODEL = 'claude-haiku-4-5-20251001';
// 「考える量(effort)」を指定できるモデルか（以前の Haiku 4.5 などは指定するとエラーになる）
function supportsEffort_(model) { return !/haiku-4|sonnet-4-5|claude-3/.test(String(model || '')); }
// 断られた時の自動切替（fallbacks: "default"）が使えるモデルか（Haiku や以前の Sonnet では使えない）
function supportsFallback_(model) { return /^claude-(sonnet-5-5|opus-5|fable-5)/.test(String(model || '')); }
// 添付見積書のAI-OCRは画像/PDFを読むため視覚対応モデル（既定Sonnet）を使う
function OCR_MODEL_() { return cfg_('ANTHROPIC_OCR_MODEL', 'claude-sonnet-5-5'); }
// 「新規か既存の続きか」の判断に使うモデル。このアプリの肝なので一番よく考えるモデル（Opus 5.5）で、
// メール本文・既存案件の内容と社内メモ・共通のキーワードを見比べて判断する。
// （前のスクリプト プロパティ ANTHROPIC_DECIDE_MODEL は使わない。変える時は CASE_JUDGE_MODEL）
function DECIDE_MODEL_() { return cfg_('CASE_JUDGE_MODEL', 'claude-opus-5-5'); }
function DECIDE_EFFORT_() { return cfg_('CASE_JUDGE_EFFORT', 'medium'); }
// メールから案件を1件ずつ取り出すモデル（前は Haiku。タスクと案件の見分けを正しくするため Sonnet）
function INTAKE_MODEL_() { return cfg_('ANTHROPIC_INTAKE_MODEL', 'claude-sonnet-5-5'); }
var INTAKE_TIME_BUDGET_MS = 4 * 60 * 1000;   // メール取り込み1回で、新しいやり取りに手を付けてよい時間
var OCR_MAX_BYTES = 5 * 1024 * 1024; // 5MB超の添付はスキップ（API上限・コスト対策）

// ===== メイン（5分毎トリガー） =====
function importCaseEmails() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    var lblDone = getOrCreateLabel_(DONE_LABEL);
    var lblUpd = getOrCreateLabel_(UPD_LABEL);
    var lblSkip = getOrCreateLabel_(SKIP_LABEL);
    var lblDup = getOrCreateLabel_(DUP_LABEL);
    var lblOld = getOrCreateLabel_(OLD_LABEL);
    var lblConfirm = getOrCreateLabel_(CONFIRM_LABEL);
    var lblMulti = getOrCreateLabel_(MULTI_LABEL);
    refreshMembers_();    // 菱熱の担当者（アプリのマスター）
    pruneThreadMemory_(); // 古くなった「やり取り⇔案件」の記録を1日1回掃除
    if (typeof caseMailLabelReplies_ === 'function') caseMailLabelReplies_(); // 通知メールへの返信も取り込む（CaseMail.gs）
    // 取込対象は「直近に届いたメール」だけ。過去メールは遡って登録しない（newer_than:2d＋下の時間ガード）
    // ※Gmailのラベルは1通ごと。処理済みのやり取りでも、新しい返信には印が無いので再び拾われる
    //   （＝返信は進捗として扱いたいので、これ自体は正しい）。重複しないよう下の「記録」で判定する。
    // コールセンター（セントラル・アイ）のメールは、ラベルが無くても取り込む（2026-12-22）
    var q = '{label:' + SRC_LABEL + ' ' + CALLCENTER_DOMAINS_().map(function (d) { return 'from:' + d; }).join(' ') + '} -label:' + DONE_LABEL + ' -label:' + UPD_LABEL +
            ' -label:' + SKIP_LABEL + ' -label:' + DUP_LABEL + ' -label:' + OLD_LABEL +
            ' -label:' + CONFIRM_LABEL + ' -label:' + MULTI_LABEL + ' newer_than:2d';
    var threads = GmailApp.search(q, 0, 20);
    if (!threads.length) { Logger.log('対象メールなし'); return; }

    var maxAgeMs = INTAKE_MAX_AGE_HOURS_() * 60 * 60 * 1000;
    var nNew = 0, nUpd = 0, nDup = 0, nSkip = 0, nOld = 0, nConfirm = 0, nMulti = 0, nKnown = 0;
    // 時間の上限: Apps Script は1回6分まで。判断に Opus を使うので1件に時間がかかる。
    // 4分を過ぎたら新しいやり取りには手を付けず、次の回（5分ごと）に続きから（途中で止まって二重に登録しないように）
    var startedAt = Date.now(), nLater = 0;
    threads.forEach(function (th) {
      if (Date.now() - startedAt > INTAKE_TIME_BUDGET_MS) { nLater++; return; }
      // 期間ガード: 最新メールが古いスレッドは登録・更新しない（過去案件の遡り登録を防ぐ）。
      // 期間外ラベルを付けて以後スキャン対象から外す（毎回の再判定・APIコストも避ける）。
      var lastAt = th.getLastMessageDate();
      if (lastAt && (Date.now() - lastAt.getTime()) > maxAgeMs) {
        th.addLabel(lblOld); nOld++;
        Logger.log('期間外のため取込せず（' + Utilities.formatDate(lastAt, 'Asia/Tokyo', 'yyyy-MM-dd HH:mm') + '）: ' + th.getFirstMessageSubject());
        return;
      }
      var msgs = th.getMessages();
      var m = msgs[msgs.length - 1];        // 最新（進捗判定・受付日フォールバック用）
      var emailText = buildThreadText_(th); // スレッド全体を文脈に（最初の依頼＋以降の進捗）

      // ===== (0) こちらが送った通知メール（件名に [案件#…]。CaseMail.gs）のやり取り =====
      //   通知を送っただけ（最後が自分の通知メール）なら取り込まない。客先の返信なら、その案件の記録に残し、その案件の更新として読む
      var noticeCaseId = (typeof caseMailCaseOfThread_ === 'function') ? caseMailCaseOfThread_(th) : null;
      if (noticeCaseId) {
        if (caseMailIsOurNotice_(m)) { th.addLabel(lblUpd); return; }
        caseMailLogReplies_(th, noticeCaseId);
      }

      // ===== (1) このやり取りを前に処理したか（記録 → 無ければ確認待ちの記録 → それも無ければラベル） =====
      var known = recallThread_(th);
      if (noticeCaseId) known = { kind: 'case', caseId: noticeCaseId, caseIds: [noticeCaseId], pendingIds: [] };
      if (known.kind === 'pending') {
        // 確認待ち（人がまだ新規/更新を選んでいない）→ 同じ問い合わせを繰り返さない
        th.addLabel(lblConfirm); nConfirm++;
        Logger.log('確認待ちのやり取りに返信（再度の問い合わせはしない）: ' + th.getFirstMessageSubject());
        return;
      }
      if (known.kind === 'discarded') {
        th.addLabel(lblSkip); nSkip++;
        Logger.log('「破棄」と決めたやり取りへの返信のため登録しない: ' + th.getFirstMessageSubject());
        return;
      }
      if (known.kind === 'case') nKnown++;
      var knownRows = (known.caseIds || []).map(function (id) { return fetchCaseById_(id); })
        .filter(function (r, i, a) { return !!r && a.findIndex(function (x) { return x && String(x.id) === String(r.id); }) === i; });   // 統合で同じ案件になったものは1件に
      if (known.kind === 'case' && !knownRows.length) {
        // 案件が削除されている（人が消した）→ 作り直さない
        th.addLabel(lblDup); nDup++;
        Logger.log('記録の案件が見つからない（削除済み）ため登録しない: ' + th.getFirstMessageSubject());
        return;
      }

      // ===== (2) 案件を1件ずつ取り出す（タスク・確認のお願い・書類の送付などは案件にしない） =====
      var res = parseEmailCases_(emailText, { knownRows: knownRows });
      // 誰かのやること（全体への確認・作業申請書の送付など）は、案件とは別に「💡 これタスクでは？」へ
      suggestTasksFromMail_(th, m);
      var items = (res && Array.isArray(res.cases)) ? res.cases.filter(function (x) { return x && x.theater; }) : [];
      if (!items.length) {
        th.addLabel(knownRows.length ? lblDup : lblSkip);
        if (knownRows.length) nDup++; else nSkip++;
        Logger.log('案件の話なし（' + ((res && res.not_case_reason) || '案件ではない') + '）: ' + m.getSubject());
        return;
      }
      // ===== (3) 添付の見積書（菱熱工業が出したもの・まだ読んでいない添付だけ） =====
      var quotes = readNewQuotes_(th);

      var lastDateStr = Utilities.formatDate(lastAt || msgs[msgs.length - 1].getDate(), 'Asia/Tokyo', 'yyyy-MM-dd');
      var senderKind = senderKindOfThread_(th);   // だれから来た話か（初動報告が要るかを決める。2026-12-22）
      var ctx = { senderKind: senderKind, senderCode: senderCodeOfMessage_(m), th: th, m: m, emailText: emailText, participants: threadParticipants_(th), legacy: known.kind === 'legacy',
        knownRows: knownRows, quotes: quotes, single: items.length === 1, lastDateStr: lastDateStr, pendingIds: known.pendingIds || [] };
      var mem = { cs: [], ps: [] };
      var outcome = { neu: 0, upd: 0, dup: 0, conf: 0 };
      items.forEach(function (p) {
        var r;
        try { r = handleCaseItem_(p, ctx); } catch (e) { Logger.log('案件1件の処理でエラー: ' + e); r = { kind: 'dup' }; }
        if (r.caseId) mem.cs.push(String(r.caseId));
        if (r.pendingId) mem.ps.push(String(r.pendingId));
        outcome[r.kind] = (outcome[r.kind] || 0) + 1;
      });
      // 前に記録した案件も残す（このやり取りの続きで使う）
      knownRows.forEach(function (r) { if (mem.cs.indexOf(String(r.id)) === -1) mem.cs.push(String(r.id)); });
      if (mem.cs.length || mem.ps.length) rememberThread_(th, mem);
      if (mem.cs.length || mem.ps.length) rememberCustomers_(th);   // 客先の人をアドレスの表にためる
      nNew += outcome.neu; nUpd += outcome.upd; nDup += outcome.dup; nConfirm += outcome.conf;
      th.addLabel(outcome.conf ? lblConfirm : outcome.neu ? lblDone : outcome.upd ? lblUpd : lblDup);
      if (items.length > 1) { nMulti++; Logger.log('1通に ' + items.length + ' 件の案件: 新規 ' + outcome.neu + ' / 更新 ' + outcome.upd + ' / 確認待ち ' + outcome.conf + ' / 新しい話なし ' + outcome.dup + '（' + m.getSubject() + '）'); }
    });
    var n = function (v) { return String(Math.round(Number(v) || 0)); };
    Logger.log('新規 ' + n(nNew) + ' / 進捗更新 ' + n(nUpd) + ' / 新しい話なし ' + n(nDup) + ' / 案件でない ' + n(nSkip) + ' / 期間外 ' + n(nOld) +
      ' / 確認待ち ' + n(nConfirm) + ' / 複数の案件が書いてあったメール ' + n(nMulti) + '（うち記録済みのやり取り ' + n(nKnown) + '）' +
      (nLater ? ' / 時間切れで次の回に回した ' + n(nLater) : ''));
  } catch (e) {
    Logger.log('importCaseEmails error: ' + e);
  } finally {
    lock.releaseLock();
  }
}

function getOrCreateLabel_(name) { return GmailApp.getUserLabelByName(name) || GmailApp.createLabel(name); }

// ===== 個人タスクの提案「💡 これタスクでは？」（メール・LINE → task_suggestions） =====
// メンバーが頼まれた・引き受けた、まだ終わっていない作業をAIが拾い、アプリの個人タスクの枠に提案として出す。
// 担当者がはっきりしないものは出さない。同じ提案は dedupe_key で1回だけ（破棄されたものは二度と入らない）。
var SUGG_MIN_CONF = 0.7;
// 案件にならなかったメール・まとめメールの「一番新しい1通」から拾う（返信のたびに同じものを拾い直さない）
function suggestTasksFromMail_(th, m) {
  try {
    var apiKey = cfg_('ANTHROPIC_API_KEY');
    if (!apiKey || !m) return 0;
    var text = '件名: ' + m.getSubject() + '\n差出人: ' + m.getFrom() + '\n宛先: ' + m.getTo() +
      (m.getCc() ? '\nCC: ' + m.getCc() : '') +
      '\n日時: ' + Utilities.formatDate(m.getDate(), 'Asia/Tokyo', 'yyyy-MM-dd HH:mm') + '\n\n' +
      String(m.getPlainBody() || '').slice(0, 3500);
    // CC に入っているだけのメンバー（宛先に入っていない）の作業は登録しない（2026-11-30 小山さん）
    var ccOnly = mailCcOnlyMembers_(m.getTo(), m.getCc(), m.getFrom());
    return suggestTasksFromText_(apiKey, text, 'mail', 'mail:' + m.getId(), th ? threadUrl_(th) : '', null, { ccOnly: ccOnly });
  } catch (e) { Logger.log('タスク提案(メール)エラー: ' + e); return 0; }
}
// メールの宛先・CC から、CC に入っているだけのメンバー（宛先・差出人に入っていない）の苗字を出す
function mailAddrs_(s) { return (String(s || '').match(/[^\s<>,;"']+@[^\s<>,;"']+/g) || []).map(function (a) { return a.toLowerCase(); }); }
function mailCcOnlyMembers_(to, cc, from) {
  var toSet = {}; mailAddrs_(to).concat(mailAddrs_(from)).forEach(function (a) { toSet[a] = 1; });
  var out = [];
  mailAddrs_(cc).forEach(function (a) { var nm = MEMBER_EMAILS[a]; if (nm && !toSet[a] && out.indexOf(nm) === -1) out.push(nm); });
  // 宛先に同じ人の別のアドレスがある時は「CC だけ」にしない
  return out.filter(function (nm) { return !Object.keys(toSet).some(function (a) { return MEMBER_EMAILS[a] === nm; }); });
}
// 登録済みのタスク（個人タスクのまだ終わっていないもの・提案中のもの）を読む（2026-11-30）
function loadKnownTasks_() {
  var key = cfg_('SUPABASE_SERVICE_ROLE_KEY'); if (!key) return null;
  var h = { apikey: key, Authorization: 'Bearer ' + key };
  var get = function (path) { var r = UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/' + path, { headers: h, muteHttpExceptions: true }); if (r.getResponseCode() >= 300) return null; try { return JSON.parse(r.getContentText()) || []; } catch (e) { return null; } };
  var K = { list: [], pt: {} };
  var pt = get('personal_tasks?select=person,tasks') || [];
  pt.forEach(function (row) {
    var tasks = Array.isArray(row.tasks) ? row.tasks : []; K.pt[row.person] = tasks;
    tasks.forEach(function (t, i) { if (t && t.text) K.list.push({ id: 'p' + K.list.length, kind: 'p', person: row.person, text: String(t.text), idx: i, done: !!t.done }); });
  });
  var sg = get('task_suggestions?status=eq.pending&select=id,person,text,due,priority,dedupe_key') || [];
  sg.forEach(function (r) { if (r && r.text) K.list.push({ id: 'p' + K.list.length, kind: 's', person: r.person, text: String(r.text), row: r, done: false }); });
  return K;
}
// 登録済みのタスクと同じか・ほぼ同じか（担当が違っても同じ取組なら同じ。2026-12-22）
function isKnownTask_(K, person, text) {
  if (!K) return false;
  return K.list.some(function (k) { return isDuplicateNote_(k.text, text) || isDuplicateNote_(text, k.text); });
}
// 「もう終わった」と分かった登録済みのタスクを完了にする（個人タスク→done・提案中→完了として個人タスクに登録）
function markKnownTasksDone_(K, ids) {
  if (!K || !ids || !ids.length) return [];
  var key = cfg_('SUPABASE_SERVICE_ROLE_KEY'); if (!key) return [];
  var h = { apikey: key, Authorization: 'Bearer ' + key };
  var changed = {}, names = [];
  ids.forEach(function (id) {
    var k = K.list.filter(function (x) { return x.id === id && !x.done; })[0]; if (!k) return;
    if (k.kind === 'p') { var t = (K.pt[k.person] || [])[k.idx]; if (t && !t.done) { t.done = true; k.done = true; changed[k.person] = 1; names.push(k.person + '「' + k.text + '」'); } }
    else if (k.kind === 's') {
      K.pt[k.person] = K.pt[k.person] || [];
      K.pt[k.person].push({ text: k.text, done: true, priority: k.row.priority || 'mid', due: k.row.due || '' }); changed[k.person] = 1; k.done = true;
      if (!(typeof CV_DRY !== 'undefined' && CV_DRY)) UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/task_suggestions?id=eq.' + encodeURIComponent(k.row.id), { method: 'patch', contentType: 'application/json', headers: Object.assign({ Prefer: 'return=minimal' }, h), payload: JSON.stringify({ status: 'accepted', decided_at: new Date().toISOString() }), muteHttpExceptions: true });
      names.push(k.person + '「' + k.text + '」（提案）');
    }
  });
  if (typeof CV_DRY !== 'undefined' && CV_DRY) { if (names.length) Logger.log('[確認だけ] 完了にする: ' + names.join(' / ')); return names; }
  Object.keys(changed).forEach(function (person) {
    UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/personal_tasks?on_conflict=person', { method: 'post', contentType: 'application/json',
      headers: Object.assign({ Prefer: 'resolution=merge-duplicates,return=minimal' }, h), payload: JSON.stringify({ person: person, tasks: K.pt[person], updated_at: new Date().toISOString() }), muteHttpExceptions: true });
  });
  if (names.length) Logger.log('終わったタスクを完了に: ' + names.join(' / '));
  return names;
}
// 連絡するだけのタスクか（メールする・電話する・返信する・連絡する・伝える…）。見積り・書類など作る物があれば残す
// ※ アプリ（app.js の isContactOnlyTask）と同じ決まり
function isContactOnlyTask_(text) {
  var t = String(text || '').replace(/^[^：:]{1,20}[：:]/, '').replace(/\s/g, '');
  if (/見積|書類|資料|図面|申請書|報告書|計画書|写真|請求書|発注|手配|注文/.test(t)) return false;
  return /(メール|電話|TEL|ＴＥＬ|連絡|返信|返事|伝える|伝達|リマインド|折り返|一報|お礼|フォロー)/.test(t) &&
    /(する|しておく|を送る|を入れる|をかける|をする|伝える|入れる|送る|かける|返す|確認する)$/.test(t);
}
// 大きな取組のための手順・下準備だけのタスクか（現地へ行く・資料をもらう・聞き取り・打合せ・確認する…）。2026-12-22 小山さん
// ※ アプリ（app.js の isSmallStepTask）と同じ決まり
function isSmallStepTask_(text) {
  var t = String(text || '').replace(/^[^：:]{1,20}[：:]/, '').replace(/\s/g, '');
  if (/(現地|現場)(へ|に)?(行く|向かう|確認|調査|立会|立ち会)/.test(t)) return true;
  if (/(資料|仕様書|図面|データ|カタログ|書類|写真|情報)(を)?(もらう|貰う|いただく|頂く|取り寄せる|受け取る|入手する|回収する|借りる|集める|依頼する)$/.test(t)) return true;
  if (/(聞き取り|ヒアリング|打合せ|打ち合わせ|会議|日程調整|日程を調整)/.test(t)) return true;
  return /(行く|向かう|訪問する|伺う|立ち会う|立会う|もらう|貰う|取り寄せる|受け取る|入手する|聞く|確認する|調べる|調整する)$/.test(t);
}
// 文章からやることを拾って task_suggestions に入れる。入れた件数を返す
// aiOpts（任意）: { model, effort } … LINE・Plaud は Sonnet 5.5 で読む（Conversations.gs）。CV_DRY の時は書き込まない
function suggestTasksFromText_(apiKey, text, source, keyPrefix, sourceUrl, aiOpts, opt) {
  opt = opt || {};
  var today = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');
  // 登録済みのタスク（2026-11-30）: 先に「もう終わったもの」を完了にし、同じもの・ほぼ同じものは登録しない
  var K = loadKnownTasks_();
  var open = K ? K.list.filter(function (k) { return !k.done && RYONETSU_MEMBERS.indexOf(k.person) !== -1; }).slice(-150) : [];
  var ccOnly = (opt.ccOnly || []).filter(function (n) { return RYONETSU_MEMBERS.indexOf(n) !== -1; });
  var sys = [
    'あなたは菱熱工業（シネコン設備の保守・工事会社）の業務アシスタントです。',
    'メールやLINEのやり取り、会議・電話の記録（Plaud の要約）から、菱熱工業のメンバーが受け持つ「大きな取組」（個人タスク）を拾い出します。JSONのみ出力（前後に文章なし）。',
    '菱熱工業のメンバー（苗字）: ' + membersText_(),
    '拾うもの: メンバーが頼まれた・引き受けた、まだ終わっていない「大きな取組」だけ（工事・計画・見積り・発注など、1つの成果になる単位）。',
    '  例: 「109川崎：シアター系統の搬出入計画を決める」「平和島：厨房空調更新の見積りを出す」「日比谷：GHP更新の工程を決める」。',
    '拾わないもの（大事・2026-12-22 小山さん）: その取組のための手順・下準備はすべて出さない。',
    '  例: 現地へ行く・現地確認・現地調査に立ち会う／資料・仕様書・図面・データをもらう・取り寄せる／聞き取り・ヒアリング／打合せ・会議に出る／日程を調整する／確認する・調べる。',
    '  手順しか書いていない時は、その手順が目指している大きな取組を1つだけ出す（その取組がもう登録済みなら何も出さない）。',
    '同じ取組は1つにまとめる（担当が違っても・言い方が違っても1つ）。1つの文章から出すのは多くても' + (source === 'plaud' ? 3 : 2) + '件。',
    '拾わないもの（ほか）: すでに終わったこと／客先や協力会社など相手側がやること／',
    '  連絡するだけのこと（「〜にメールする」「〜に電話する」「返信する」「連絡する」「伝える」「確認の連絡をする」など。書類・見積りなど作る物が無いもの）／',
    '  新しい修理・工事の依頼そのもの（案件として別に登録している）／挨拶・お礼・雑談・情報共有だけのもの。',
    'person: 担当がメンバーの誰か、名指し・宛先・「○○さんお願いします」・本人の「対応します」などで',
    '  はっきり分かる時だけ、その苗字（上のリストの表記）。はっきりしなければ、その作業は出さない。',
    'text: 30字以内。「劇場名：大きな取組」（劇場が無ければ「取組」だけ）。「決める」「出す」「仕上げる」など成果で終える。例「109川崎：シアター系統の搬出入計画を決める」。',
    'due: 期限が書いてあれば YYYY-MM-DD。今日は ' + today + '。「明日」「今週中」「来週月曜」などは日付に直す。無ければ空文字。',
    'reason: 根拠を40字以内（誰が何と言ったか）。',
    'confidence: 0〜1。確信が持てないものは出さない。無ければ空配列（出さないのが普通）。',
    'done: 下の「登録済みのタスク」のうち、この文章で「もう終わった・済んだ・送った・手配した」とはっきり分かるものの id。はっきりしなければ入れない。',
    'tasks には、登録済みのタスク（全員分）と同じ取組・その取組の一部になる手順は出さない（言い方・担当が違っても出さない）。',
    (ccOnly.length ? 'CC に入っているだけのメンバー（' + ccOnly.join('・') + '）の作業は出さない（宛先の人の作業だけ）。' : ''),
    '登録済みのタスク（まだ終わっていない）: ' + JSON.stringify(open.map(function (k) { return { id: k.id, person: k.person, text: k.text }; })),
    'スキーマ: {"done":[string],"tasks":[{"person":string,"text":string,"due":string,"reason":string,"confidence":number}]}'
  ].filter(function (x) { return x; }).join('\n');
  var j = safeJson_(anthropicText_(apiKey, sys, text, source === 'plaud' ? 1500 : 800, aiOpts));
  // 先に、もう終わったものを完了にする（登録するかを決める前に）
  if (j && Array.isArray(j.done) && j.done.length) markKnownTasksDone_(K, j.done.map(String));
  var list = (j && Array.isArray(j.tasks)) ? j.tasks : [];
  var rows = [];
  list.forEach(function (t) {
    if (!t) return;
    var person = memberMatch_(surnameOnly_(t.person || ''));
    var body = String(t.text || '').trim().slice(0, 60);
    var conf = (typeof t.confidence === 'number') ? t.confidence : 0;
    if (!person || !body || conf < SUGG_MIN_CONF) return;
    if (isContactOnlyTask_(body)) return;   // メール・電話・返信など連絡だけのものは入れない（2026-11-20）
    if (isSmallStepTask_(body)) return;   // 現地へ行く・資料をもらう・聞き取りなど手順だけのものは入れない（2026-12-22）
    if (ccOnly.indexOf(person) !== -1) return;   // CC に入っているだけの人の作業は入れない（2026-11-30）
    if (isKnownTask_(K, person, body)) return;   // もう登録してあるもの（個人タスク・提案中・今完了にしたもの）は入れない
    if (rows.some(function (r) { return isDuplicateNote_(r.text, body) || isDuplicateNote_(body, r.text); })) return;   // 同じ取組は1つ（担当が違っても）
    var due = /^\d{4}-\d{2}-\d{2}$/.test(String(t.due || '')) ? t.due : null;
    rows.push({
      person: person, text: body, due: due, priority: 'mid', source: source,
      reason: String(t.reason || '').slice(0, 80), source_url: sourceUrl || '',
      dedupe_key: keyPrefix + ':' + normalizeText_(person + body).slice(0, 60), status: 'pending'
    });
  });
  if (!rows.length) return 0;
  if (typeof CV_DRY !== 'undefined' && CV_DRY) { Logger.log('[確認だけ] タスクを提案: ' + rows.map(function (r) { return r.person + '「' + r.text + '」'; }).join(' / ')); return rows.length; }
  var key = cfg_('SUPABASE_SERVICE_ROLE_KEY');
  if (!key) return 0;
  // 同じ dedupe_key が既にあれば入れない（破棄・登録済みの提案を復活させない）
  var res = UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/task_suggestions?on_conflict=dedupe_key', {
    method: 'post', contentType: 'application/json',
    headers: { apikey: key, Authorization: 'Bearer ' + key, Prefer: 'resolution=ignore-duplicates,return=minimal' },
    payload: JSON.stringify(rows), muteHttpExceptions: true
  });
  if (res.getResponseCode() >= 300) {
    Logger.log('タスク提案の登録に失敗（表が未作成かも: SETUP_TASK_SUGGESTIONS.sql）: ' + res.getContentText());
    return 0;
  }
  Logger.log('タスクを提案: ' + rows.map(function (r) { return r.person + '「' + r.text + '」'; }).join(' / '));
  return rows.length;
}

// ===== やり取り（スレッド）⇔ 案件 の記録 =====
// 値: {c:案件id} 登録/更新済み ／ {p:確認待ちid} 人の確認待ち ／ {m:1} まとめメール。at=記録した時刻
var THREAD_MEMORY_DAYS = 180; // これより古い記録は掃除（返信が半年以上空いたら改めて判断）
function threadMemKey_(th) { return 'TH_' + th.getId(); }
function rememberThread_(th, v) {
  try {
    v.at = Date.now();
    PropertiesService.getScriptProperties().setProperty(threadMemKey_(th), JSON.stringify(v));
  } catch (e) { Logger.log('やり取りの記録に失敗: ' + e); }
}
function readThreadMemory_(th) {
  try {
    var raw = PropertiesService.getScriptProperties().getProperty(threadMemKey_(th));
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}
// このやり取りを前に処理したかを返す。
//   {kind:'case', caseId} / {kind:'pending', pendingId} / {kind:'discarded'} / {kind:'multi'}
//   {kind:'legacy'} = 記録はないが処理済みのラベルがある（この仕組みを入れる前に処理） / {kind:'none'} = 初めて
function recallThread_(th) {
  var mem = readThreadMemory_(th);
  // 記録: {c:案件id}（前の形）／{cs:[案件id…], ps:[確認待ちid…]}（1通に複数の案件）／{m:1}（前の形のまとめメール）
  if (mem && (mem.cs || mem.ps)) {
    var ps = (mem.ps || []).map(function (id) { return fetchPendingById_(id); }).filter(function (x) { return !!x; });
    var waiting = ps.filter(function (x) { return x.status === 'pending'; }).map(function (x) { return String(x.id); });
    var decided = ps.filter(function (x) { return x.decided_case_id; }).map(function (x) { return String(x.decided_case_id); });
    var ids = (mem.cs || []).concat(decided);
    if (!ids.length && waiting.length) return { kind: 'pending', pendingId: waiting[0] };
    return { kind: 'case', caseIds: ids, caseId: ids[0], pendingIds: waiting };
  }
  if (mem && mem.m) return { kind: 'none' };   // 前の形のまとめメール → 今は1件ずつ取り出す
  if (mem && mem.c) return { kind: 'case', caseId: String(mem.c), caseIds: [String(mem.c)] };
  var names = (th.getLabels() || []).map(function (l) { return l.getName(); });
  var pend = null;
  if (mem && mem.p) pend = fetchPendingById_(mem.p);
  else if (names.indexOf(CONFIRM_LABEL) !== -1) pend = fetchPendingByThread_(th); // 記録前の確認待ち
  if (pend) {
    if (pend.status === 'pending') return { kind: 'pending', pendingId: String(pend.id) };
    if (pend.status === 'discarded') return { kind: 'discarded' };
    if (pend.decided_case_id) {
      rememberThread_(th, { cs: [String(pend.decided_case_id)] }); // 人が選んだ案件を以後の「正」にする
      return { kind: 'case', caseId: String(pend.decided_case_id), caseIds: [String(pend.decided_case_id)] };
    }
  }
  if (names.indexOf(DONE_LABEL) !== -1 || names.indexOf(UPD_LABEL) !== -1 || names.indexOf(DUP_LABEL) !== -1) return { kind: 'legacy' };
  return { kind: 'none' };
}
// 記録の掃除（1日1回・古いものだけ）
function pruneThreadMemory_() {
  try {
    var props = PropertiesService.getScriptProperties();
    var last = Number(props.getProperty('TH_PRUNED_AT') || 0);
    if (Date.now() - last < 24 * 60 * 60 * 1000) return;
    var all = props.getProperties();
    var limit = Date.now() - THREAD_MEMORY_DAYS * 24 * 60 * 60 * 1000;
    var n = 0;
    Object.keys(all).forEach(function (k) {
      if (k.indexOf('TH_') !== 0 || k === 'TH_PRUNED_AT') return;
      var v; try { v = JSON.parse(all[k]); } catch (e) { v = null; }
      if (!v || !v.at || v.at < limit) { props.deleteProperty(k); n++; }
    });
    props.setProperty('TH_PRUNED_AT', String(Date.now()));
    if (n) Logger.log('やり取りの古い記録を掃除: ' + n + '件');
  } catch (e) { Logger.log('記録の掃除に失敗: ' + e); }
}
// 案件1件を取得（記録の案件が残っているか・更新の基準にする）
function fetchCaseById_(id) {
  var rows = queryCases_('id=eq.' + encodeURIComponent(id));
  if (rows && rows.length) return rows[0];
  // 重複でほかの案件に統合されていたら、統合先の案件（統合元のメールに来た返信も、統合先の続きとして取り込む。2026-12-23）
  var to = mergedInto_(id);
  rows = to ? queryCases_('id=eq.' + encodeURIComponent(to)) : null;
  return rows && rows.length ? rows[0] : null;
}
function mergedInto_(id) {
  try {
    var key = cfg_('SUPABASE_SERVICE_ROLE_KEY'); if (!key) return '';
    var r = UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/case_merges?select=dst_id&src_id=eq.' + encodeURIComponent(id), { headers: { apikey: key, Authorization: 'Bearer ' + key }, muteHttpExceptions: true });
    if (r.getResponseCode() >= 300) return '';   // 表がまだ（SETUP_CASE_MERGE.sql の前）
    var j = JSON.parse(r.getContentText()) || []; return j[0] ? String(j[0].dst_id) : '';
  } catch (e) { return ''; }
}
function fetchPendingRows_(filter) {
  var key = cfg_('SUPABASE_SERVICE_ROLE_KEY');
  if (!key) return [];
  var res = UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/case_intake_pending?' + filter +
    '&select=id,status,decided_case_id&order=created_at.desc&limit=1', {
    method: 'get', headers: { apikey: key, Authorization: 'Bearer ' + key }, muteHttpExceptions: true
  });
  if (res.getResponseCode() >= 300) return [];
  try { return JSON.parse(res.getContentText()) || []; } catch (e) { return []; }
}
function fetchPendingById_(id) { var r = fetchPendingRows_('id=eq.' + encodeURIComponent(id)); return r.length ? r[0] : null; }
function threadUrl_(th) { return 'https://mail.google.com/mail/u/0/#all/' + th.getId(); }
function fetchPendingByThread_(th) { var r = fetchPendingRows_('thread_url=eq.' + encodeURIComponent(threadUrl_(th))); return r.length ? r[0] : null; }
// スレッド全体を1つのテキストに（最初の依頼＋以降のやり取り）。長すぎる場合は先頭優先で丸める
function buildThreadText_(th) {
  var msgs = th.getMessages();
  var out = '件名: ' + msgs[0].getSubject() + '\n';
  for (var i = 0; i < msgs.length; i++) {
    var mm = msgs[i];
    out += '\n--- メッセージ' + (i + 1) + ' ---\n差出人: ' + mm.getFrom() +
      ' / 日時: ' + Utilities.formatDate(mm.getDate(), 'Asia/Tokyo', 'yyyy-MM-dd HH:mm') + '\n' + mm.getPlainBody();
    if (out.length > 8000) { out = out.slice(0, 8000); break; }
  }
  return out;
}
function normalizeCompany_(v) {
  if (!v) return 'TOHOシネマズ';
  for (var i = 0; i < COMPANY_LIST.length; i++) if (COMPANY_LIST[i] === v) return v;
  var t = tmNorm_(v).replace(/^株式会社|株式会社$/g, '').trim();
  for (var j = 0; j < COMPANY_ALIASES_.length; j++) if (COMPANY_ALIASES_[j][0].test(t)) return COMPANY_ALIASES_[j][1];
  return v;
}
function normalizeCategory_(v, company) {
  v = String(v || '').trim();
  if (v === 'プロジェクト' && company !== undefined && normalizeCompany_(company) !== 'TOHOシネマズ') v = '空調更新';   // プロジェクトは TOHO だけ（2026-12-03）
  if (CATEGORY_RENAME_[v]) v = CATEGORY_RENAME_[v];   // 前の名前（修理など）で答えた時も今の名前に
  for (var i = 0; i < CATEGORY_LIST.length; i++) if (CATEGORY_LIST[i] === v) return v;
  return 'その他';
}
// 敬称・名を落として苗字だけにする（「山田太郎様」→「山田太郎」→ 空白区切りなら先頭のみ）
function surnameOnly_(s) {
  if (!s) return '';
  s = String(s).trim().replace(/(様|さん|殿|氏)$/g, '');
  s = s.split(/[ 　,、\/]/)[0];          // 「山田 太郎」→「山田」
  return s.replace(/(様|さん|殿|氏)$/g, '').trim();
}
// 菱熱メンバーの苗字に一致するか（「小山和也」等もヒットさせる前方一致）
function memberMatch_(s) {
  if (!s) return '';
  for (var i = 0; i < RYONETSU_MEMBERS.length; i++) {
    if (s.indexOf(RYONETSU_MEMBERS[i]) === 0) return RYONETSU_MEMBERS[i];
  }
  return '';
}
// 客先担当者(tc_person)とR担当者(r_person)の取り違えを補正し、苗字のみに正規化
function fixPersons_(p) {
  var tc = surnameOnly_(p.tc_person || '');
  var r = surnameOnly_(p.r_person || '');
  var tcMember = memberMatch_(tc);
  var rMember = memberMatch_(r);
  if (rMember) {
    r = rMember;                     // R担当はメンバー表記（苗字）に正規化
  } else if (r) {
    // R担当にメンバー以外の名前 → 実は客先担当の可能性が高い
    if (!tc) tc = r;
    r = '';
  }
  if (tcMember) {
    // 客先担当に菱熱メンバー → R担当へ移す（既にR担当がいれば単に除去）
    if (!r) r = tcMember;
    tc = '';
    Logger.log('担当者補正: 客先担当に菱熱メンバー(' + tcMember + ')が入っていたためR担当へ');
  }
  p.tc_person = tc;
  p.r_person = r;
  return p;
}

// ===== Claude: メール解析（新規/進捗の判定＋項目抽出） =====
// ===== メールから「案件」を1件ずつ取り出す =====
// 案件＝1つの劇場の、設備の修理・工事・更新・調査・点検・見積りなど、菱熱工業が請け負う仕事の単位。
// 1通に複数の劇場・複数の別々の仕事があれば1件ずつ分ける。誰かのやること（全体への確認・作業申請書の送付・
// 日程の連絡だけ・書類の送付など）は案件にしない（suggestTasksFromMail_ が個人タスクに提案する）。
// opts.knownRows … このやり取りで前に登録・更新した案件（その劇場の話は続き＝progress）
function parseEmailCases_(emailText, opts) {
  opts = opts || {};
  var apiKey = cfg_('ANTHROPIC_API_KEY');
  if (!apiKey) { Logger.log('ANTHROPIC_API_KEY未設定'); return null; }
  var today = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');
  var known = (opts.knownRows || []).map(function (r) { return '・' + (r.theater || '') + '：' + String(r.estimate_name || r.content || '').slice(0, 60); });
  var sys = [
    'あなたはシネコン（映画館）の空調などの設備の保守・工事会社「菱熱工業」の案件管理アシスタントです。',
    'メール（やり取り全体）を読み、「案件」を1件ずつ取り出します。JSONのみ出力（前後に文章なし）。今日は ' + today + '。',
    '',
    '【案件とは】1つの劇場（映画館）の、設備の修理・工事・更新・調査・点検・見積りなど、菱熱工業が請け負う仕事の単位。',
    '・劇場がはっきりしているものだけ。劇場名が書いてない・「全劇場」「各店」「全体」だけのものは案件にしない。',
    '・1通に複数の劇場、または同じ劇場の別々の仕事（別々に見積り・対応するもの）があれば、1件ずつ分けて cases に入れる。',
    '  1つの依頼の中の作業の細かい内訳（例: 同じ修理の部品交換と試運転）は分けない。',
    '【案件にしないもの】（誰かのやること＝タスク。cases に入れない）',
    '・全体・各劇場への確認や周知のお願い（例「全体に確認する」「各店に周知してください」「全劇場に聞いてください」）',
    '・作業申請書・入館申請・作業届などの作成・送付・提出、書類や資料の送付',
    '・日程の連絡・調整だけの話、会議・打合せの案内や議事録の共有、お礼・挨拶・情報共有だけのもの',
    '・社内の段取り・手配・発注だけの話（ただし、ある劇場の工事の進み具合として書かれていれば、その案件の progress）',
    '',
    '各案件の項目:',
    '- theater: 劇場名（正式な書き方に寄せる。例「TOHOシネマズ 日比谷」「109シネマズ 川崎」）。company: 次のいずれか（なければ原文）' + JSON.stringify(COMPANY_LIST) + '。' + COMPANY_HINT,
    '- intent: "new"＝新しい依頼・新しい仕事 / "progress"＝すでにある仕事の進み具合（日程・見積り提出・完了報告など）',
    '- title: 案件名＝「どこで・どうなった（何をする）」だけ。20字以内。劇場名・会社名・日付・人の名前・「〜の件」「対応」は入れない（例: シアター7空調機冷えない・SCR3 GHP更新工事・ロビートイレ天井水漏れ）。category: 次のいずれか ' + JSON.stringify(CATEGORY_LIST) + '（' + CATEGORY_RULES_TEXT.replace(/\n/g, ' ') + '）。content: その案件の要点1〜3文（ほかの案件の話は入れない）',
    '- received_date: その案件の依頼の日 YYYY-MM-DD（分からなければ空文字）',
    '- r_person: 菱熱工業の担当（次のリストの苗字と一致する時だけ。無ければ空文字）' + membersText_() + '。tc_person: 客先（劇場・運営会社）の担当の苗字（菱熱工業の人は入れない）。敬称は付けない',
    '- progress: survey_date=現地調査の日 / quote_date=見積書の提出日 / order_date=客先から注文・発注・正式な依頼が来た日（菱熱工業が出した見積りに対して「注文します」「発注します」「この見積りでお願いします」「進めてください」など。最初の修理の相談・見積りの依頼は入れない） / work_start_date=作業・工事の開始日 / work_end_date=作業・工事の完了日（YYYY-MM-DD。無ければ空文字）。',
    '  note=その案件について一番新しいメッセージで分かった新しい進展だけ1〜3文（経緯の繰り返し・日付の列挙はしない。無ければ空文字）',
    '- confidence: 0〜1（その案件が本当に案件だと言える確かさ）',
    '案件が1件も無い時は cases を空にして、not_case_reason に理由を短く。',
    known.length ? '【このやり取りで前に登録した案件】（この劇場の話は、その案件の続き＝intent は progress）\n' + known.join('\n') : '',
    'スキーマ: {"cases":[{"theater":string,"company":string,"intent":"new"|"progress","title":string,"category":string,"content":string,"received_date":string,"r_person":string,"tc_person":string,"progress":{"survey_date":string,"quote_date":string,"order_date":string,"work_start_date":string,"work_end_date":string,"note":string},"confidence":number}],"not_case_reason":string}'
  ].filter(function (x) { return x !== ''; }).join('\n');
  var j = safeJson_(anthropicText_(apiKey, sys, emailText, 2500, { model: INTAKE_MODEL_(), effort: 'low' }));
  if (!j) return null;
  var list = Array.isArray(j.cases) ? j.cases : [];
  j.cases = list.filter(function (x) { return x && x.theater && (typeof x.confidence !== 'number' || x.confidence >= 0.5) && !/^(全劇場|各店|全店|全体|複数)/.test(String(x.theater)); });
  j.cases.forEach(fixTheater_);   // 劇場名をアプリの劇場の一覧にそろえる（同じ劇場を別の名前で増やさない）
  return j;
}
// ===== だれから来た話か（2026-12-22 小山さん: 初動報告が要るのは、コールセンターと劇場から来たメールだけ。本社・菱熱からの発信は不要） =====
//  callcenter＝コールセンター / theater＝劇場 / hq＝本社 / toho＝TOHO の人だが劇場か本社か分からない（要る扱い） / ryonetsu＝菱熱工業 / other＝そのほか
//  見るのは、やり取りの最初のメールの差出人。菱熱が転送・返信したものから始まる時は、引用の一番古い差出人
function CALLCENTER_DOMAINS_() { return cfg_('CALLCENTER_DOMAINS', 'central-eye.co.jp').split(',').map(function (x) { return x.trim().toLowerCase(); }).filter(String); }
function addrOf_(s) { var m = String(s || '').match(/[^\s<>,;"'（(]+@[A-Za-z0-9.-]+/g); return m ? m[m.length - 1].toLowerCase().replace(/^mailto:/, '') : ''; }
// アドレスの表の1行（同じ回の中では1回だけ読む）
var ACCOUNT_MEMO_ = {};
function accountOf_(addr) {
  if (Object.prototype.hasOwnProperty.call(ACCOUNT_MEMO_, addr)) return ACCOUNT_MEMO_[addr];
  var row = null;
  try {
    var key = cfg_('SUPABASE_SERVICE_ROLE_KEY');
    var r = UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/customer_accounts?select=*&email=eq.' + encodeURIComponent(addr), { headers: { apikey: key, Authorization: 'Bearer ' + key }, muteHttpExceptions: true });
    if (r.getResponseCode() >= 300) return undefined;   // 読めない（無いのとは違う → 登録もしない）
    row = (JSON.parse(r.getContentText()) || [])[0] || null;
  } catch (e) { Logger.log('アドレスの表を読めない: ' + e); return undefined; }
  ACCOUNT_MEMO_[addr] = row;
  return row;
}
// 客先の会社のメール（@より後ろ）→ アプリの会社名。表に無い人でも、これで客先と分かる（2026-12-23 小山さん「ドメインを見たら分かる」）
//  スクリプトのプロパティ CUSTOMER_DOMAINS（例 example.co.jp=会社名,…）で足せる
var CUSTOMER_DOMAIN_COMPANY_ = { 'tohocinemas.co.jp': 'TOHOシネマズ', 'tokyu-rec.co.jp': '109シネマズ', 'unitedcinemas.co.jp': 'ユナイテッドシネマ', 'cinemasunshine.co.jp': '佐々木興業', 'korona.co.jp': 'コロナワールド', 'aeonent.jp': 'イオンシネマズ', 'movix.co.jp': 'MOVIX' };
function customerCompanyOfDomain_(dom) {
  dom = String(dom || '').toLowerCase();
  var extra = {}; cfg_('CUSTOMER_DOMAINS', '').split(',').forEach(function (x) { var a = x.split('='); if (a.length === 2 && a[0].trim()) extra[a[0].trim().toLowerCase()] = a[1].trim(); });
  return extra[dom] || CUSTOMER_DOMAIN_COMPANY_[dom] || '';
}
function senderKindOf_(addr) {
  addr = addrOf_(addr);
  if (!addr) return 'other';
  var local = addr.split('@')[0], dom = addr.split('@')[1];
  if (/^ryonetsu(-ai)?\.com$/.test(dom) || MEMBER_EMAILS[addr]) return 'ryonetsu';
  if (CALLCENTER_DOMAINS_().some(function (d) { return dom === d || dom.slice(-(d.length + 1)) === '.' + d; })) return 'callcenter';
  // アプリのアドレスの表: 劇場が入っていれば劇場（支配人・社員も）、本社の人なら本社
  var row = accountOf_(addr);
  if (row) {
    var role = String(row.role || '').trim();
    if (role === '本社') return 'hq';
    if (String(row.theater || '').trim()) return 'theater';
    if (!role) return 'hq';   // 役職も劇場も空＝今までの書き方の本社。役職だけあって劇場が空（自動で登録・要確認）は、下でアドレスから見る
  }
  if (dom === 'tohocinemas.co.jp') return local.indexOf('.') === -1 ? 'theater' : 'toho';   // 表に無い: 劇場名だけのアドレスは劇場・個人名（名前.頭文字）は分からない
  return 'other';
}
// 転送・返信の引用から、一番古い差出人（一番下の引用）
function oldestQuotedSender_(body) {
  var re = /^[>\s*]*(?:差出人|送信者|送信元|From)[*\s]*[:：]([^\n]*@[^\n]*)$|^([^\n]*@[^\n]*?)(?:>|&gt;)?\s*(?:wrote|のメール|さんは書きました)?\s*[:：]\s*$/gim;
  var m, last = '';
  while ((m = re.exec(String(body || ''))) !== null) { var a = addrOf_(m[1] || m[2]); if (a) last = a; }
  return last;
}
// 今回のメール1通の差出人（LINE の「自動更新（客先 or 菱熱）」に出す。2026-12-23）: mail:<種類>[:菱熱の人の名前]
//  菱熱の人が客先のメールを転送してきた時は、もとの客先。グループのアドレス（tc-hvac-desk@）経由で届いた客先の返信も、もとの人
function senderCodeOfMessage_(m) {
  try {
    var from = realSenderOf_(m), kind = senderKindOf_(from);
    return senderCode_(from, kind);
  } catch (e) { Logger.log('今回の差出人が分からない: ' + e); return ''; }
}
// もとの差出人（「名前 <アドレス>」の形）
function realSenderOf_(m) {
  var from = m.getFrom();
  if (senderKindOf_(from) !== 'ryonetsu') return from;
  var orig = ''; try { orig = String(m.getHeader('X-Original-From') || m.getHeader('X-Original-Sender') || ''); } catch (e) {}
  if (!addrOf_(orig) && !MEMBER_EMAILS[addrOf_(from)]) { try { orig = String(m.getReplyTo() || ''); } catch (e) {} }
  if (!addrOf_(orig) && /^\s*(fwd?|転送)\s*[:：]/i.test(String(m.getSubject() || ''))) orig = oldestQuotedSender_(m.getPlainBody());
  return addrOf_(orig) && senderKindOf_(orig) !== 'ryonetsu' ? orig : from;
}
// 差出人の名前（「柳本 崇嘉 <…>」の名前の所。アドレスだけの時は ''）
function displayNameOf_(from) {
  var n = String(from || '').replace(/<[^>]*>\s*$/, '').replace(/^[\s"']+|[\s"']+$/g, '').trim();
  return /@/.test(n) ? '' : n.replace(/[:：\n]/g, ' ').slice(0, 30);
}
// mail:<種類>[:だれ]。だれ＝劇場の短い名前と名前（例「宇都宮 柳本 崇嘉」）。名前が劇場名だけの時は「宇都宮 劇場」
function senderCode_(from, kind) {
  var addr = addrOf_(from), dom = addr.split('@')[1], nm = displayNameOf_(from), row = accountOf_(addr) || {};
  if (kind === 'ryonetsu') return 'mail:ryonetsu' + (MEMBER_EMAILS[addr] ? ':' + MEMBER_EMAILS[addr] : nm ? ':' + nm : '');
  if (kind === 'callcenter') return 'mail:callcenter';
  if (kind === 'other' && (customerCompanyOfDomain_(dom) || isCustomerDomain_(dom))) kind = 'customer';
  if (canonTheater_(nm, customerCompanyOfDomain_(dom))) nm = '';   // 差出人の名前が「TOHOシネマズ宇都宮」のような劇場名
  nm = String(row.person || '').trim() || nm;
  var th = String(row.theater || '').trim(), who = nm;
  if (th) who = (shortTheaterOf_(th) + ' ' + (nm || '劇場')).trim();
  else if (kind === 'hq') who = ('本社 ' + nm).trim();
  return 'mail:' + kind + (who ? ':' + who : '');
}
function shortTheaterOf_(name) {
  var r = theaterMasterList_().filter(function (x) { return x.name === name; })[0];
  return (r && r.short_name) || String(name).replace(/^[^\s　]+[\s　]+/, '');
}

// ===== 客先のアドレスを自動でためる（2026-12-23 小山さん） =====
//  案件のやり取りに出てきた客先の人が、アドレスの表に無ければ足す。もうある人は触らない。
//  ・足すのは差出人だけ・会社のメール（CUSTOMER_DOMAIN_COMPANY_）だけ
//  ・署名に劇場名があればその劇場の「社員」、部署名があれば「本社」、分からなければ劇場を空にして「要確認」
//  ・「通知だけ」で入れる（ログインはできない）。社員なので、劇場の通知メールは自動では届かない（案件の担当者の時だけ）
function rememberCustomers_(th) {
  var n = 0;
  try {
    th.getMessages().slice(-10).forEach(function (m) { if (rememberCustomer_(realSenderOf_(m), m.getPlainBody())) n++; });
  } catch (e) { Logger.log('客先のアドレスをためる所でエラー: ' + e); }
  return n;
}
function rememberCustomer_(from, body) {
  var addr = addrOf_(from), co = customerCompanyOfDomain_(addr.split('@')[1]);
  if (!co || /^(no-?reply|do-?not-?reply|mailer-daemon|postmaster|info|system|support)/.test(addr) || accountOf_(addr) !== null) return false;   // undefined＝表を読めない時も足さない
  var nm = displayNameOf_(from), own = canonTheater_(nm, co), sig = own ? { theater: own.name } : placeOfSignature_(ownText_(body), co);
  if (own) nm = '';
  var role = sig.hq ? '本社' : '社員', today = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');
  var row = { email: addr, company: co, theater: sig.theater || '', person: nm, role: role, notify_only: true, note: 'メールから自動 ' + today + (sig.theater || sig.hq ? '' : '・要確認'), updated_by: '自動', updated_at: new Date().toISOString() };
  if (typeof CV_DRY !== 'undefined' && CV_DRY) return false;
  var key = cfg_('SUPABASE_SERVICE_ROLE_KEY');
  var r = UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/customer_accounts?on_conflict=email', { method: 'post', contentType: 'application/json',
    headers: { apikey: key, Authorization: 'Bearer ' + key, Prefer: 'resolution=ignore-duplicates,return=minimal' }, payload: JSON.stringify(row), muteHttpExceptions: true });
  if (r.getResponseCode() >= 300) { Logger.log('客先のアドレスを足せない: ' + r.getResponseCode()); return false; }
  ACCOUNT_MEMO_[addr] = row;
  Logger.log('客先のアドレスを足した: ' + co + ' ' + (row.theater || (sig.hq ? '本社' : '要確認')));
  return true;
}
// その人が書いた所だけ（下の引用は除く）
function ownText_(body) {
  var out = [];
  String(body || '').split(/\r?\n/).some(function (l) {
    if (/^\s*>/.test(l) || /^[\s*]*(差出人|送信者|送信元|From)[*\s]*[:：]/i.test(l) || /^\s*[-_＿]{2,}.*(Original|Forwarded|転送)/i.test(l) || /^\s*_{10,}\s*$/.test(l) || /@[^\n]*[>＞]?\s*(wrote|のメール)?\s*[:：]\s*$/.test(l)) return true;
    out.push(l); return false;
  });
  return out.join('\n');
}
// 署名（終わりの12行）から、劇場か本社かを見る。劇場名だけの行・「劇場名 名前」の行だけを数える（「宇都宮の件」のような文は数えない）
function placeOfSignature_(text, co) {
  var lines = String(text || '').split('\n').map(function (l) { return tmNorm_(l).trim(); }).filter(String).slice(-12), found = {}, hq = false;
  var list = theaterMasterList_().filter(function (t) { return t.company === co || (co === '109シネマズ' && t.company === '東急レクリエーション'); });
  lines.forEach(function (l) {
    var k = tmKey_(l);
    list.forEach(function (t) {
      [t.name].concat(tmAliases_(t)).some(function (n) {
        var q = tmKey_(n); if (q.length < 5 || k.indexOf(q) !== 0) return false;
        var rest = k.slice(q.length);
        if (rest.length > 14 || /^(の|に|は|を|が|で|へ|と|様|さん|御中)|(です|ます|件|様|御中)$/.test(rest)) return false;
        found[t.name] = Math.max(found[t.name] || 0, q.length); return true;
      });
    });
    if (l.length <= 40 && !/様|御中|菱熱/.test(l) && /(本社|本部|建設部|施設部|管理部|事業部|開発部|運営部|営業部|総務部|経理部)/.test(l)) hq = true;
  });
  // 「日本橋」と「日本橋〇〇」のように重なる時は、長い名前の方
  var names = Object.keys(found).sort(function (a, b) { return found[b] - found[a]; });
  names = names.filter(function (n) { return !names.some(function (o) { return o !== n && tmKey_(o).indexOf(tmKey_(n)) === 0; }); });
  if (names.length === 1) return { theater: names[0] };
  return names.length ? {} : { hq: hq };
}
// アドレスの表に、同じ会社のメール（@より後ろ）の人がいれば客先（本人が表に無くても）。フリーメールは数えない
function isCustomerDomain_(dom) {
  if (!dom || /^(gmail\.com|googlemail\.com|yahoo\.co\.jp|yahoo\.com|outlook\.(com|jp)|hotmail\.(com|co\.jp)|icloud\.com|docomo\.ne\.jp|ezweb\.ne\.jp|softbank\.ne\.jp)$/.test(dom)) return false;
  try {
    var key = cfg_('SUPABASE_SERVICE_ROLE_KEY');
    var r = UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/customer_accounts?select=company&limit=1&email=ilike.' + encodeURIComponent('*@' + dom), { headers: { apikey: key, Authorization: 'Bearer ' + key }, muteHttpExceptions: true });
    return r.getResponseCode() < 300 && (JSON.parse(r.getContentText()) || []).length > 0;
  } catch (e) { return false; }
}
function senderKindOfThread_(th) {
  try {
    var m0 = th.getMessages()[0];
    var kind = senderKindOf_(m0.getFrom());
    if ((kind === 'ryonetsu' || kind === 'other') && /^\s*(re|fwd?|返信|転送)\s*[:：]/i.test(String(m0.getSubject() || ''))) {
      var q = oldestQuotedSender_(m0.getPlainBody());
      if (q) kind = senderKindOf_(q);
    }
    return kind;
  } catch (e) { Logger.log('差出人の種類が分からない: ' + e); return ''; }
}
// 緊急案件: メールの件名に【緊急】（[緊急] も）があれば、案件に 🚩（cases.urgent）を付ける。自動では外さない（外すのは菱熱が手で）
var URGENT_SUBJECT_RE = /【\s*緊急\s*】|\[\s*緊急\s*\]|［\s*緊急\s*］/;
function isUrgentMail_(m) { try { return !!(m && URGENT_SUBJECT_RE.test(String(m.getSubject() || ''))); } catch (e) { return false; } }
// 取り出した案件1件を、新規／更新／確認待ち のどれかにする
function handleCaseItem_(p, ctx) {
  fixPersons_(p);
  var urgent = isUrgentMail_(ctx.m);
  var received = clampReceivedDate_(p.received_date, ctx.lastDateStr);
  var quote = pickQuoteFor_(ctx.quotes, p, ctx.single);
  var prog = p.progress || {};
  var hasNews = !!((prog.note || '').trim() || hasProgressDates_(prog));
  // 前にこのやり取りで登録した案件で、同じ劇場のもの → その案件の続き（AIの判断はしない）
  var kc = matchKnownRow_(ctx.knownRows, p, ctx.single);
  if (kc) {
    if (hasNews || quote || urgent) { updateCase_(kc, prog, p.content, quote, null, { urgent: urgent, by: ctx.senderCode }); return { kind: 'upd', caseId: kc.id }; }
    return { kind: 'dup', caseId: kc.id };
  }
  var decision = decideCaseWithRecheck_(p, received, ctx.participants, ctx.emailText, ctx.legacy);
  if (ctx.legacy && !(decision.decision === 'update' && decision.row)) {
    Logger.log('処理済みのやり取りへの返信。続き先を特定できないため登録せず: ' + (p.title || ''));
    return { kind: 'dup' };
  }
  if (decision.decision === 'update' && decision.row) {
    if (p.intent === 'progress' || quote || hasNews || urgent) { updateCase_(decision.row, prog, p.content, quote, null, { urgent: urgent, by: ctx.senderCode }); return { kind: 'upd', caseId: decision.row.id }; }
    Logger.log('既存と同一（新情報なし）で登録せず: ' + (p.title || '') + ' → id=' + decision.row.id);
    return { kind: 'dup', caseId: decision.row.id };
  }
  if (decision.decision === 'review') {
    // 新規か更新か決められない → 登録せず「登録確認」へ（人がアプリで選ぶ。LINE には送らない）
    return { kind: 'conf', pendingId: queueIntakeConfirm_(p, received, ctx.m, ctx.th, decision.reason || '新規か更新か判断できませんでした', null, '', ctx.senderKind) };
  }
  // 近い日程（既定7日）に同じ劇場の進行中案件があれば、AIが「新規」と言っても人に確かめる
  var near = findNearbyActiveCases_(p, received);
  if (near.length) return { kind: 'conf', pendingId: queueIntakeConfirm_(p, received, ctx.m, ctx.th, INTAKE_CONFIRM_DAYS_() + '日以内に同じ劇場の進行中案件があります', near, '', ctx.senderKind) };
  var newId = insertCase_({
    urgent: urgent, sender_kind: ctx.senderKind || '', by: ctx.senderKind && ctx.senderKind !== 'other' && String(ctx.senderCode || '').split(':')[1] !== ctx.senderKind ? 'mail:' + ctx.senderKind : (ctx.senderCode || ''),
    dup_suspect_id: findDupSuspect_(p, received),
    company: normalizeCompany_(p.company), theater: p.theater || '', received_date: received,
    tc_person: p.tc_person || '', r_person: p.r_person || '',
    category: normalizeCategory_(p.category, p.company || ''), content: p.content || '', title: p.title || '',
    survey_date: prog.survey_date || '', work_start_date: prog.work_start_date || '', work_end_date: prog.work_end_date || '',
    estimate_name: quote ? quote.estimate_name : '', estimate_amount: quote ? quote.estimate_amount : '',
    quote_date: (quote && quote.quote_date) || prog.quote_date || '', quote_file: quote ? quote.file : ''
  });
  return { kind: newId ? 'neu' : 'dup', caseId: newId };
}
// このやり取りで前に登録した案件のうち、同じ劇場のもの（1件だけの返信なら、その1件）
function matchKnownRow_(rows, p, single) {
  rows = rows || [];
  if (!rows.length) return null;
  if (rows.length === 1 && single) return rows[0];
  var core = theaterCore_(p.theater);
  var hit = rows.filter(function (r) { return core && theaterCore_(r.theater) === core; });
  return hit.length === 1 ? hit[0] : null;
}

// ===== 添付の見積書を読む（菱熱工業が出した見積書だけ・税抜・まだ読んでいない添付だけ） =====
var QUOTE_SEEN_KEY = 'QUOTE_SEEN';   // 読んだメール（メールid → 読んだ時刻）。同じ添付を何度も読まない
function readNewQuotes_(th) {
  if (cfg_('QUOTE_OCR', 'on') === 'off') return [];
  var apiKey = cfg_('ANTHROPIC_API_KEY');
  if (!apiKey) return [];
  var props = PropertiesService.getScriptProperties();
  var seen = {};
  try { seen = JSON.parse(props.getProperty(QUOTE_SEEN_KEY) || '{}') || {}; } catch (e) { seen = {}; }
  var out = [], dirty = false;
  var msgs = th.getMessages();
  for (var i = msgs.length - 1; i >= 0; i--) {     // 新しいメールから
    var mm = msgs[i], id = mm.getId();
    if (seen[id]) continue;
    var atts = mm.getAttachments({ includeInlineImages: false, includeAttachments: true });
    for (var j = 0; j < atts.length; j++) {
      var a = atts[j];
      var ct = String(a.getContentType() || '').toLowerCase();
      var isImg = ct.indexOf('image/') === 0, isPdf = ct === 'application/pdf';
      if (!isImg && !isPdf) continue;
      if (a.getSize() > OCR_MAX_BYTES) { Logger.log('添付が大きすぎて見積書を読まない: ' + a.getName()); continue; }
      var block = isPdf
        ? { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: Utilities.base64Encode(a.getBytes()) } }
        : { type: 'image', source: { type: 'base64', media_type: normalizeImageMime_(ct), data: Utilities.base64Encode(a.getBytes()) } };
      var q = ocrQuote_(apiKey, block);
      if (!q || !q.is_quote) continue;
      if (!q.is_ryonetsu) { Logger.log('菱熱工業が出した見積書ではないため使わない: ' + a.getName() + '（発行元: ' + (q.issuer || '不明') + '）'); continue; }
      if (!q.estimate_amount) { Logger.log('見積書の金額を読めない: ' + a.getName()); continue; }
      q.file = a.getName();
      q.mail_date = Utilities.formatDate(mm.getDate(), 'Asia/Tokyo', 'yyyy-MM-dd');
      Logger.log('見積書を読んだ: ' + a.getName() + ' → ' + q.estimate_amount + '円（' + q.amount_from + '）' + (q.theater ? ' / ' + q.theater : ''));
      out.push(q);
    }
    seen[id] = Date.now(); dirty = true;
  }
  if (dirty) {
    // 60日より前は忘れる・多くても新しい200件だけ（スクリプトプロパティの大きさの上限のため）
    var keys = Object.keys(seen).filter(function (k) { return seen[k] > Date.now() - 60 * 86400000; }).sort(function (x, y) { return seen[y] - seen[x]; }).slice(0, 200);
    var kept = {}; keys.forEach(function (k) { kept[k] = seen[k]; });
    try { props.setProperty(QUOTE_SEEN_KEY, JSON.stringify(kept)); } catch (e) { Logger.log('読んだ見積書の記録に失敗: ' + e); }
  }
  return out;   // 新しい順
}
// 案件に合う見積書（案件が1件ならいちばん新しい見積書。複数なら劇場名が合うもの）
function pickQuoteFor_(quotes, p, single) {
  if (!quotes || !quotes.length) return null;
  var core = theaterCore_(p.theater);
  var hit = quotes.filter(function (q) { return core && (theaterCore_(q.theater) === core || String(q.estimate_name || '').replace(/[\s　]/g, '').indexOf(core) !== -1); });
  if (hit.length) return hit[0];
  return single ? quotes[0] : null;
}

// ===== Supabase: 既存案件を取得（フィルタ指定） =====
function queryCases_(filter, limit) {
  var key = cfg_('SUPABASE_SERVICE_ROLE_KEY');
  if (!key) { Logger.log('SUPABASE_SERVICE_ROLE_KEY未設定'); return []; }
  var cols = 'id,company,theater,received_date,category,content,memo,customer_memo,advice_note,status,r_person,tc_person,estimate_name,estimate_amount,survey_date,quote_date,work_start_date,work_end_date';
  var get = function (c) {
    return UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/cases?' + filter + '&select=' + c + '&order=received_date.desc&limit=' + (limit || 25), {
      method: 'get', headers: { apikey: key, Authorization: 'Bearer ' + key }, muteHttpExceptions: true
    });
  };
  var res = get(cols + ',order_date');   // 受注日（2026-12-14）。列がまだ無い時（SETUP_ORDER.sql の前）は前の列で読む
  if (res.getResponseCode() >= 300) res = get(cols);
  if (res.getResponseCode() >= 300) { Logger.log('候補取得失敗: ' + res.getContentText()); return []; }
  try { return JSON.parse(res.getContentText()) || []; } catch (e) { return []; }
}
// 従来互換（testConnections用）: 劇場名 exact
function fetchTheaterCases_(theater) { return queryCases_('theater=eq.' + encodeURIComponent(theater)); }
// ===== 劇場名を、アプリの劇場の一覧（theaters）の名前にそろえる =====
// AI が書いた劇場名（例「TOHOシネマズくずは」）を、一覧の正しい名前（「TOHOシネマズ くずはモール」）に直してから登録する。
// 同じ劇場が別の名前で増えないようにするため。そろえ方（上から順に。合わなければ AI の名前のまま）:
//   1) 一覧の名前と同じ（空白・記号の違いは無視）  2) 一覧の「別の呼び方」（aliases の列。名寄せの時に入れる）と同じ
//   3) 同じ会社の劇場で、会社名を除いた場所の名前が同じ  4) 同じ会社の劇場で、場所の名前が片方に含まれ、合う劇場が1つだけ
// 会社は、劇場名に付いている会社名（TOHO・109 など）を先に見る（無ければ AI が書いた会社）。別の会社の劇場には寄せない。
var TM_CACHE_ = null;
function theaterMasterList_() {
  if (TM_CACHE_) return TM_CACHE_;
  TM_CACHE_ = [];
  var key = cfg_('SUPABASE_SERVICE_ROLE_KEY'); if (!key) return TM_CACHE_;
  var sels = ['name,company,aliases,short_name', 'name,company,aliases', 'name,company'];   // 新しい列がまだ無い DB でも動く
  for (var i = 0; i < sels.length; i++) {
    try {
      var res = UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/theaters?select=' + sels[i] + '&limit=3000', { method: 'get', headers: { apikey: key, Authorization: 'Bearer ' + key }, muteHttpExceptions: true });
      if (res.getResponseCode() < 300) { TM_CACHE_ = JSON.parse(res.getContentText()) || []; break; }
    } catch (e) { Logger.log('劇場の一覧の取得に失敗: ' + e); }
  }
  return TM_CACHE_;
}
var TM_BRANDS_ = [
  [/TOHO\s*(シネマズ|CINEMAS)?|東宝/i, ['TOHOシネマズ']],
  [/109\s*(シネマズ|CINEMAS)?/i, ['109シネマズ']],
  [/ユナイテッド[・･\s]*シネマ|UNITED\s*CINEMAS|シネプレックス|^CPX|^UC/i, ['ユナイテッドシネマ']],
  [/グランドシネマサンシャイン|シネマサンシャイン|CINEMA\s*SUNSHINE|^GCS|^CS/i, ['佐々木興業', 'シネマサンシャイン']],
  [/コロナ(シネマ)?ワールド|コロナシネマ/i, ['コロナワールド']],
  [/MOVIX|ムービックス/i, ['MOVIX']],
  [/イオンシネマ/i, ['イオンシネマズ']]
];
function tmNorm_(s) { s = String(s || ''); try { s = s.normalize('NFKC'); } catch (e) {} return s; }
function tmKey_(s) { return tmNorm_(s).replace(/[\s　・･\-‐－（）()「」『』.,、。]/g, '').toLowerCase(); }
function tmPlace_(s) {
  var t = tmNorm_(s);
  TM_BRANDS_.forEach(function (b) { t = t.replace(new RegExp(b[0].source, 'gi'), ''); });
  return tmKey_(t.replace(/(シネマズ|シネマ|劇場|映画館)/g, ''));
}
function tmBrandCompanies_(name) {
  var t = tmNorm_(name);
  for (var i = 0; i < TM_BRANDS_.length; i++) if (TM_BRANDS_[i][0].test(t)) return TM_BRANDS_[i][1];
  return null;
}
function tmAliases_(r) {
  var a = r && r.aliases; if (!a) return [];
  if (Array.isArray(a)) return a;
  return String(a).split(/[\n,、]/);
}
// 戻り値: { name, company } … 一覧の劇場に合った時。合わなければ null
function canonTheater_(name, company) {
  var list = theaterMasterList_(); if (!name || !list.length) return null;
  var k = tmKey_(name), i, r;
  for (i = 0; i < list.length; i++) if (tmKey_(list[i].name) === k) return { name: list[i].name, company: list[i].company || '' };
  for (i = 0; i < list.length; i++) {
    var al = tmAliases_(list[i]);
    for (var j = 0; j < al.length; j++) if (al[j] && tmKey_(al[j]) === k) return { name: list[i].name, company: list[i].company || '' };
  }
  var brandCos = tmBrandCompanies_(name);   // 劇場名に会社名（冠名）が書いてあれば、それを信じる
  var cos = brandCos || (company ? [normalizeCompany_(company)] : null);
  if (!cos) return null;
  var same = list.filter(function (x) { return cos.indexOf(x.company) !== -1; });
  // 同じ会社の表示名（短い名前。例「横浜」「GP」）と同じ
  var sn = same.filter(function (x) { return x.short_name && tmKey_(x.short_name) === k; });
  if (sn.length === 1) return { name: sn[0].name, company: sn[0].company || '' };
  var pl = tmPlace_(name); if (pl.length < 2) return null;
  var eq = same.filter(function (x) { return tmPlace_(x.name) === pl; });
  if (eq.length === 1) return { name: eq[0].name, company: eq[0].company || '' };
  if (eq.length > 1) return null;
  var part = same.filter(function (x) { var q = tmPlace_(x.name); return q.length >= 2 && (q.indexOf(pl) !== -1 || pl.indexOf(q) !== -1); });
  if (part.length === 1) return { name: part[0].name, company: part[0].company || '' };
  // 会社が違って書かれていた時（例: 会社 109 の「くずは」）: 全部の会社で、場所の名前が合う劇場が1つだけならそれ（会社も直す）
  if (!brandCos && (!same.length || !part.length)) {
    var all = list.filter(function (x) { var q = tmPlace_(x.name); return q.length >= 2 && (q === pl || q.indexOf(pl) !== -1 || pl.indexOf(q) !== -1); });
    if (all.length === 1) return { name: all[0].name, company: all[0].company || '' };
  }
  return null;
}
// 案件1件の劇場名・会社を一覧にそろえる（直した時はログに残す）
function fixTheater_(p) {
  if (!p || !p.theater) return p;
  var m = canonTheater_(p.theater, p.company);
  if (m) {
    if (m.name !== p.theater) Logger.log('劇場名を一覧にそろえた: ' + p.theater + ' → ' + m.name);
    p.theater = m.name;
    if (m.company) p.company = m.company;
  }
  return p;
}
// 劇場名のコア語（会社名や「シネマズ」等を除いた店舗名）。表記ゆれの部分一致に使う
function theaterCore_(t) {
  var s = String(t || '').replace(/[\s　]/g, '');
  var strip = COMPANY_LIST.concat(['シネマサンシャイン', 'TOHOシネマズ', 'TOHO', '109シネマズ', '109', 'シネマズ', 'シネマ', 'ユナイテッド', 'MOVIX', 'ムービックス', '株式会社']);
  for (var i = 0; i < strip.length; i++) s = s.split(strip[i]).join('');
  return s;
}
// メール案件に対する既存候補を集める（劇場exact→表記ゆれ部分一致→会社単位でフォールバック）
function fetchCandidateCases_(p) {
  var theater = p.theater || '';
  var company = p.company ? normalizeCompany_(p.company) : '';
  var out = [], seen = {};
  function add(rows) {
    for (var i = 0; i < rows.length; i++) {
      var id = String(rows[i].id);
      if (!seen[id]) { seen[id] = 1; out.push(rows[i]); }
    }
  }
  if (theater) {
    // その劇場の案件は古いものまで見る（工事は何か月も前の調査・見積りの続きのことが多い）
    add(queryCases_('theater=eq.' + encodeURIComponent(theater), 80));
    var core = theaterCore_(theater); // 「TOHOシネマズ 川崎」↔「TOHO川崎」等の表記ゆれ対策（いつも足す）
    if (core && core.length >= 2) {
      var co0 = company ? '&company=eq.' + encodeURIComponent(company) : '';
      add(queryCases_('theater=ilike.*' + encodeURIComponent(core) + '*' + co0, 40));
    }
  }
  // 劇場名で1件も拾えないとき（抽出失敗・表記差）は会社単位の最近案件も候補に（AIが厳密判定）
  if (!out.length && company) add(queryCases_('company=eq.' + encodeURIComponent(company)));
  return out;
}
// ===== 共通キーワード（同じ件かを見分ける手がかり） =====
// 工事は突然始まらない。同じ件なら、担当者が替わっても同じキーワード（シアター番号・機器の記号・型式・設備の名前）で
// やり取りしている。メールと既存案件に共通するキーワードを数えて、AI の判断に添える。
var KW_DOMAIN_ = ['空調', '換気', '熱源', '冷却塔', '室外機', '室内機', '空調機', '外調機', '全熱交換器', '送風機', '排気', '給気',
  '冷温水', '冷水', '温水', '配管', '漏水', '水漏れ', '冷媒', '圧縮機', 'コンプレッサー', '基板', '制御盤', '自動制御', '中央監視',
  'ポンプ', 'ボイラー', '加湿', '除湿', '映写室', 'ロビー', '機械室', '屋上', '厨房', '売店', 'トイレ', 'ダクト', 'ドレン',
  'フィルター', 'チラー', 'パッケージ', '吹出口', 'エアコン', 'ファン', 'インバーター', 'リモコン', 'センサー', 'GHP', 'EHP', 'VRV',
  'AHU', 'FCU', 'PAC', 'RTU', '更新工事', '入替', '入れ替え', '改修', 'オーバーホール', '冷えない', '異音', '漏れ', '停止', 'エラー'];
// どの案件にも出てくる言葉（これだけが重なっても同じ件とは言えない）
var KW_GENERIC_ = { '空調': 1, '換気': 1, 'トイレ': 1, 'ロビー': 1, '屋上': 1, 'エアコン': 1, 'ファン': 1, '停止': 1, 'エラー': 1, '漏れ': 1, 'センサー': 1, 'リモコン': 1 };
function caseKeywords_(text) {
  var t = tmNorm_(text).toUpperCase(), set = {};
  // シアター・スクリーンの番号 → SCRn（「シアター3」「スクリーン3」「SCR-3」「3番スクリーン」）
  t.replace(/(?:SCR|SCREEN|シアター|スクリーン)\s*[-#NO.№]*\s*(\d{1,2})(?!\d)/g, function (m0, n) { set['SCR' + Number(n)] = 1; return m0; });
  t.replace(/(\d{1,2})\s*番?\s*(?:スクリーン|シアター)/g, function (m0, n) { set['SCR' + Number(n)] = 1; return m0; });
  // 機器の記号・型式（英字＋数字。例 GHP16-1・AHU-2・PAC1・RSXYP900L）
  (t.match(/[A-Z]{2,8}[-‐－]?\d{1,4}(?:[-‐－]?[0-9A-Z]{1,5})?/g) || []).forEach(function (w) {
    w = w.replace(/[‐－]/g, '-');
    if (/^(SCR|SCREEN|TEL|FAX|NO|PDF|HTTP|HTTPS|WWW|COM|JP|CO|AM|PM|RE|FW|ID|PR|MAIL|TOHO)/.test(w)) return;
    set[w] = 1;
  });
  KW_DOMAIN_.forEach(function (w) { if (t.indexOf(w.toUpperCase()) !== -1) set[w] = 1; });
  return Object.keys(set);
}
function caseKeywordsOfRow_(x) {
  return caseKeywords_([x.estimate_name, x.content, x.memo, x.customer_memo].filter(Boolean).join('\n'));
}
// 共通キーワード: { all: [...], specific: [...] }（specific＝どの案件にも出る言葉を除いたもの）
function sharedKeywords_(mailKw, rowKw) {
  var all = mailKw.filter(function (w) { return rowKw.indexOf(w) !== -1; });
  return { all: all, specific: all.filter(function (w) { return !KW_GENERIC_[w]; }) };
}
// 工事の話か（空調更新・改修・入替など）
function isConstructionTalk_(p, emailText) {
  if (/^(空調更新|プロジェクト|改修|新規工事|更新案件)$/.test(String(p.category || ''))) return true;
  return /工事|更新|改修|入替|入れ替え|リニューアル|施工|着工|竣工/.test(String(p.title || '') + String(p.content || ''));
}

// メールに日程（調査/見積/着工/完了）が含まれるか
function hasProgressDates_(prog) {
  if (!prog) return false;
  return !!(prog.survey_date || prog.quote_date || prog.order_date || prog.work_start_date || prog.work_end_date);
}
// スレッドのやり取り関係者（From/To/Cc のメールアドレス）を集める。同一案件判定の手がかり
function threadParticipants_(th) {
  var set = {}, out = [];
  var msgs = th.getMessages();
  for (var i = 0; i < msgs.length; i++) {
    var fields = [msgs[i].getFrom(), msgs[i].getTo(), msgs[i].getCc()].join(',');
    var parts = fields.split(',');
    for (var k = 0; k < parts.length; k++) {
      var s = String(parts[k] || '').trim();
      if (!s) continue;
      var mm = s.match(/<([^>]+)>/);
      var addr = (mm ? mm[1] : s).toLowerCase().trim();
      if (addr && addr.indexOf('@') > 0 && !set[addr]) { set[addr] = 1; out.push(addr); }
      if (out.length >= 20) return out.join(', ');
    }
  }
  return out.join(', ');
}

// ===== Claude: 既存案件との照合を「update / new / review」で判定 =====
// 精度最優先。曖昧なまま new と断定せず、続きの可能性が残るなら review（人の確認）へ。
// 過去のやり取り・関係者のつながり・対象設備を加味し、時間差や複数人のスレッドでも続報を拾う。
function decideCase_(p, received, candidates, participants, strict, emailText, legacy, kwHint) {
  var apiKey = cfg_('ANTHROPIC_API_KEY');
  if (!apiKey) return { decision: 'review', row: null, reason: 'APIキー未設定' };
  // 共通キーワードの多い案件・進行中の案件を前に並べて、多すぎる時は上から40件だけ見せる
  var mailKw = caseKeywords_([p.title, p.content, String(emailText || '').slice(0, 8000)].join('\n'));
  var ranked = candidates.map(function (x, i) {
    var sk = sharedKeywords_(mailKw, caseKeywordsOfRow_(x));
    return { x: x, sk: sk, score: sk.specific.length * 10 + sk.all.length + (isClosedStatus_(x.status) ? 0 : 3), i: i };
  }).sort(function (a, b) { return b.score - a.score || a.i - b.i; }).slice(0, 40);
  var shown = ranked.map(function (r) { return r.x; });
  var list = ranked.map(function (r, i) {
    var x = r.x, d = [];
    if (x.survey_date) d.push('調査' + x.survey_date);
    if (x.quote_date) d.push('見積' + x.quote_date);
    if (x.work_start_date) d.push('着工' + x.work_start_date);
    if (x.work_end_date) d.push('完了' + x.work_end_date);
    return (i + 1) + '. id=' + x.id +
      ' 劇場=' + (x.theater || '?') +
      ' 受付=' + (x.received_date || '?') +
      ' 種別=' + (x.category || '?') +
      ' 状態=' + (x.status || '?') +
      (x.tc_person ? ' 客先担当=' + x.tc_person : '') +
      (x.r_person ? ' R担当=' + x.r_person : '') +
      (x.estimate_name ? ' 見積名=' + String(x.estimate_name).slice(0, 60) : '') +
      (d.length ? ' 日程[' + d.join(',') + ']' : '') +
      '\n    共通キーワード=' + (r.sk.all.length ? r.sk.all.join('・') : '（なし）') +
      '\n    内容=' + String(x.content || '').slice(0, 600) +
      (x.memo ? '\n    社内メモ=' + String(x.memo).slice(0, 900) : '') +
      (x.customer_memo ? '\n    客先向けメモ=' + String(x.customer_memo).slice(0, 300) : '');
  }).join('\n');
  var sys = [
    'あなたは映画館（シネコン）の空調設備の保守・工事会社「菱熱工業」の案件管理の担当者です。',
    '新しく届いたメールの案件が、既存案件の続き（＝同じ一件）か、新しい別の一件かを見分けます。これは案件管理の肝なので、一件ずつ丁寧に照合してください。JSONのみ出力（前後に文章なし）。',
    'decision は次の3つのいずれか:',
    '- "update": 既存案件のどれかと「同じ一件」（matched_id を必ず返す）。',
    '- "new": どの既存案件とも別の、新しい一件。',
    '- "review": 既存案件の続きの可能性があるが、どれか決めきれない（人が確認する）。',
    '判断のきまり:',
    '- 工事（新規工事・更新・改修・入替）は突然始まらない。必ず前に、調査・見積り・打合せのやり取りがある。工事の話で、同じ劇場に同じ設備・シアター番号・機器の記号・型式・キーワードの既存案件があれば、その案件の続き（update）。',
    '- 菱熱工業の担当者（R担当）や、メールの差出人・宛先が前と違っても、同じ内容（同じキーワード）なら同じ案件。担当が替わった・時間が空いた、だけで別の案件にしない。',
    '- 各既存案件の「共通キーワード」は、メールと既存案件の両方に出てくる言葉（シアター番号・機器の記号・設備の名前）。具体的な共通キーワード（例 SCR3・GHP16-1・チラー・冷却塔）がある既存案件は、続きの可能性が高い。',
    '- 「調査→見積→注文→日程調整→作業→完了報告→請求」の流れの続きは update。見積りの出し直し・金額の相談・日程の変更も update。',
    '- new にしてよいのは、新しい故障・不具合の連絡や新しい依頼で、既存案件と設備・場所・キーワードが重ならない時だけ。完了した案件と同じ設備でも、新しい故障の連絡なら new。',
    '- 既存案件の続きかもしれないのに、どれか1つに決めきれない時は "review"。曖昧なまま new にしない。',
    '- 判断はメール本文（件名・本文・引用部分）と、既存案件の内容・見積名・社内メモを突き合わせて行う。要約だけで決めない。',
    (strict ? '- これは再確認です。既存案件を一件ずつ、キーワード・設備・場所・日程の流れで照合し直すこと。' : ''),
    (kwHint ? '- 【注意】' + kwHint : ''),
    (legacy ? '- 【重要】このメールのやり取りは、以前に既存案件として登録または更新済みです。新しい案件ではありません。続き先の既存案件を探して "update" で返すこと。特定できなければ "review"。' : ''),
    'confidence は、その判断がどれくらい確かか 0〜1。',
    'スキーマ: {"decision":"update"|"new"|"review","matched_id":string(updateの時のみ),"confidence":0〜1の数値,"reason":string(日本語で簡潔に。update の時は決め手になったキーワード)}'
  ].filter(function (x) { return x !== ''; }).join('\n');
  var user = [
    '# 新しいメール案件',
    '劇場: ' + (p.theater || ''),
    '会社: ' + (p.company || ''),
    '受付: ' + received,
    '種別: ' + (p.category || ''),
    '件名: ' + (p.title || ''),
    '客先担当: ' + (p.tc_person || '') + ' / R担当: ' + (p.r_person || ''),
    'やり取りの関係者(メール): ' + (participants || '(不明)'),
    '内容: ' + (p.content || ''),
    'このメールのキーワード: ' + (mailKw.length ? mailKw.join('・') : '（なし）'),
    '',
    '# メール本文（やり取り全体・抜粋）',
    String(emailText || '').slice(0, 8000) || '(なし)',
    '',
    '# 既存案件（同じ劇場。共通キーワードの多い順・進行中を先に）',
    list
  ].join('\n');
  var j = safeJson_(anthropicText_(apiKey, sys, user, 1500, { model: DECIDE_MODEL_(), effort: DECIDE_EFFORT_() }));
  candidates = shown;   // 一致 id は見せた候補の中から探す
  if (!j || !j.decision) return { decision: 'review', row: null, reason: 'AI応答不正' };
  var conf = (typeof j.confidence === 'number') ? j.confidence : 0;
  var row = null;
  if (j.decision === 'update') {
    for (var i = 0; i < candidates.length; i++) if (String(candidates[i].id) === String(j.matched_id)) { row = candidates[i]; break; }
    if (!row) return { decision: 'review', row: null, confidence: conf, reason: '一致idが候補に無い: ' + (j.reason || '') };
    if (conf < 0.6) return { decision: 'review', row: row, confidence: conf, reason: '一致だが確信不足(' + conf + '): ' + (j.reason || '') };
    return { decision: 'update', row: row, confidence: conf, reason: j.reason || '' };
  }
  if (j.decision === 'new') {
    // あいまいなまま新規にしない: 確信が低ければ review（人の確認へ）
    if (conf < 0.6) return { decision: 'review', row: null, confidence: conf, reason: '新規判断だが確信不足(' + conf + '): ' + (j.reason || '') };
    return { decision: 'new', row: null, confidence: conf, reason: j.reason || '' };
  }
  return { decision: 'review', row: null, confidence: conf, reason: j.reason || '' };
}

// 迷ったら過去案件を再確認: 1回目が review なら会社全体＋表記ゆれで候補を集め直して厳密に見直す
function decideCaseWithRecheck_(p, received, participants, emailText, legacy) {
  var candidates = fetchCandidateCases_(p);
  if (!candidates.length) {
    if (!legacy) return { decision: 'new', row: null, reason: '同じ劇場/会社の既存案件が無い' };
    candidates = fetchBroadCandidates_(p, []); // 処理済みのやり取りなら、会社全体から続き先を探す
    if (!candidates.length) return { decision: 'review', row: null, reason: '続き先の候補が見つからない' };
  }
  var d1 = decideCase_(p, received, candidates, participants, false, emailText, legacy);
  // 工事の話なのに「新規」と出た時、具体的な共通キーワードのある進行中の既存案件があれば、念のため厳しく見直す
  if (d1.decision === 'new' && isConstructionTalk_(p, emailText)) {
    var mk = caseKeywords_([p.title, p.content, String(emailText || '').slice(0, 8000)].join('\n'));
    var hits = candidates.filter(function (x) { return !isClosedStatus_(x.status) && sharedKeywords_(mk, caseKeywordsOfRow_(x)).specific.length > 0; });
    if (hits.length) {
      var hint = '工事の話です。工事は突然始まらないので、次の進行中の既存案件と同じキーワードがないか、もう一度照合してください: ' +
        hits.slice(0, 5).map(function (x) { return 'id=' + x.id + '（共通: ' + sharedKeywords_(mk, caseKeywordsOfRow_(x)).specific.join('・') + '）'; }).join('、');
      Logger.log('工事の話で「新規」と出たが、共通キーワードのある進行中の案件があるため見直す: ' + (p.title || ''));
      return decideCase_(p, received, fetchBroadCandidates_(p, candidates), participants, true, emailText, legacy, hint);
    }
  }
  if (d1.decision !== 'review') return d1;
  // 曖昧 → 会社全体の過去案件も含めて集め直し、厳密モードで再判定
  var broad = fetchBroadCandidates_(p, candidates);
  Logger.log('曖昧のため過去案件を再確認（候補' + broad.length + '件）: ' + (p.title || ''));
  return decideCase_(p, received, broad, participants, true, emailText, legacy);
}
// 再確認用に候補を広げる（既存候補＋会社全体の最近案件＋劇場名の表記ゆれ一致）
function fetchBroadCandidates_(p, base) {
  var out = [], seen = {};
  function add(rows) {
    for (var i = 0; i < rows.length; i++) {
      var id = String(rows[i].id);
      if (!seen[id]) { seen[id] = 1; out.push(rows[i]); }
    }
  }
  add(base || []);
  var company = p.company ? normalizeCompany_(p.company) : '';
  if (company) add(queryCases_('company=eq.' + encodeURIComponent(company)));
  var core = theaterCore_(p.theater || '');
  if (core && core.length >= 2) add(queryCases_('theater=ilike.*' + encodeURIComponent(core) + '*'));
  return out;
}

// 受付日の遡り防止: AIが本文から拾った日付が、今回届いたメールの日より
// RECEIVED_MAX_BACKDATE_DAYS(既定14日)以上前／未来なら採用せず、メール受信日を使う。
function RECEIVED_MAX_BACKDATE_DAYS_() { return Number(cfg_('RECEIVED_MAX_BACKDATE_DAYS', '14')) || 14; }
function clampReceivedDate_(candidate, mailDateStr) {
  var s = String(candidate || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return mailDateStr;
  var c = new Date(s + 'T00:00:00+09:00').getTime();
  var m = new Date(mailDateStr + 'T00:00:00+09:00').getTime();
  if (isNaN(c) || isNaN(m)) return mailDateStr;
  if (c > m) return mailDateStr;                                            // 未来日は使わない
  if ((m - c) > RECEIVED_MAX_BACKDATE_DAYS_() * 24 * 60 * 60 * 1000) {
    Logger.log('受付日が古すぎるためメール受信日を採用: ' + s + ' → ' + mailDateStr);
    return mailDateStr;
  }
  return s;
}

// ===== 登録確認キュー（新規か更新か迷ったら登録せず人に聞く） =====
// 「近い日程」の判定日数。同じ劇場でこの日数以内に進行中案件があれば新規登録せず確認へ回す。
function INTAKE_CONFIRM_DAYS_() { return Number(cfg_('INTAKE_CONFIRM_DAYS', '7')) || 7; }

// 同じ劇場・進行中で、受付日が INTAKE_CONFIRM_DAYS 以内の既存案件を返す（無ければ空配列）
function findNearbyActiveCases_(p, received) {
  var out = [];
  try {
    var cands = fetchCandidateCases_(p);
    if (!cands.length) return out;
    var theaterKey = normalizeText_(p.theater || '');
    var limitMs = INTAKE_CONFIRM_DAYS_() * 24 * 60 * 60 * 1000;
    var baseAt = received ? new Date(received + 'T00:00:00+09:00').getTime() : Date.now();
    for (var i = 0; i < cands.length; i++) {
      var x = cands[i];
      if (isClosedStatus_(x.status)) continue;                       // 終了案件は対象外
      if (theaterKey && normalizeText_(x.theater || '') !== theaterKey) continue; // 別の劇場は対象外
      if (!x.received_date) continue;
      var d = new Date(x.received_date + 'T00:00:00+09:00').getTime();
      if (isNaN(d) || Math.abs(baseAt - d) > limitMs) continue;      // 期間外は対象外
      out.push(x);
    }
  } catch (e) { Logger.log('近接案件の取得エラー: ' + e); }
  return out;
}

// 確認待ちとして case_intake_pending に積む（アプリの「🆕 登録確認」で人が決める）。
// 案件は登録しない（人がアプリでボタンを押した時に登録/更新される）。LINE には送らない（2026-11-30 から。LINE の送信数の上限のため）
// srcUrl（任意）: メール以外（LINE・Plaud）の時の、元の記録へのリンク
// senderKind（任意）: だれから来た話か（senderKindOfThread_）。メールでない時（LINE・Plaud）は菱熱の中の話
function queueIntakeConfirm_(p, received, m, th, reason, candidates, srcUrl, senderKind) {
  var key = cfg_('SUPABASE_SERVICE_ROLE_KEY');
  if (!key) { Logger.log('SUPABASE_SERVICE_ROLE_KEY未設定のため確認キューに積めません'); return ''; }
  var cands = candidates || [];
  if (!cands.length) { try { cands = fetchCandidateCases_(p); } catch (e) { cands = []; } }
  var dates = p.progress || {};
  var body = {
    company: normalizeCompany_(p.company) || '',
    theater: p.theater || '',
    received_date: received || null,
    category: normalizeCategory_(p.category, p.company || '') || '',
    tc_person: p.tc_person || '',
    r_person: p.r_person || '',
    title: (p.title || (m ? m.getSubject() : '') || '').slice(0, 300),
    content: String(p.content || (m ? m.getPlainBody().slice(0, 1500) : '')),
    progress_note: String((p.progress && p.progress.note) || ''),
    survey_date: dates.survey_date || null,
    quote_date: dates.quote_date || null,
    work_start_date: dates.work_start_date || null,
    work_end_date: dates.work_end_date || null,
    intent: p.intent || '',
    reason: String(reason || '').slice(0, 500),
    // 候補は人が見て選ぶぶんだけ（多すぎても選べないので上位5件）
    candidates: cands.slice(0, 5).map(function (x) {
      return {
        id: String(x.id), theater: x.theater || '', received_date: x.received_date || '',
        category: x.category || '', status: x.status || '',
        estimate_name: x.estimate_name || '', content: String(x.content || '').slice(0, 200)
      };
    }),
    thread_url: th ? threadUrl_(th) : (srcUrl || ''),
    sender_kind: senderKind || (th ? '' : 'ryonetsu')
  };
  var postPending = function () {
    return UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/case_intake_pending', {
      method: 'post', contentType: 'application/json',
      headers: { apikey: key, Authorization: 'Bearer ' + key, Prefer: 'return=representation' },
      payload: JSON.stringify(body), muteHttpExceptions: true
    });
  };
  var res = postPending();
  if (res.getResponseCode() >= 300 && /sender_kind/.test(res.getContentText())) { delete body.sender_kind; res = postPending(); }   // 列がまだ（SETUP_SENDER_KIND.sql の前）
  if (res.getResponseCode() >= 300) {
    Logger.log('確認キュー登録失敗（テーブル未作成かも: SETUP_INTAKE_CONFIRM.sql）: ' + res.getContentText());
    return '';
  }
  Logger.log('確認待ちに追加（登録せず）: ' + (p.theater || '') + ' / ' + (body.title || '') + ' / ' + reason);
  var rows;
  try { rows = JSON.parse(res.getContentText()); } catch (e) { rows = null; }
  var id = (rows && rows[0] && rows[0].id) ? rows[0].id : '';
  return id;
}

// ===== 二重登録の疑い検出 =====
// 2つの文章の似ぐあい（0〜1）。共通するバイグラムの割合（短い方を基準）。
function textSimilarity_(a, b) {
  var x = normalizeText_(a), y = normalizeText_(b);
  if (!x || !y) return 0;
  var bx = bigrams_(x), by = bigrams_(y);
  if (!bx.count || !by.count) return 0;
  var hit = 0;
  for (var g in bx.set) if (by.set[g]) hit++;
  return hit / Math.min(bx.count, by.count);
}
// 「終了した案件」＝二重登録の相手として扱わない
function isClosedStatus_(s) {
  s = String(s || '');
  return s === '完了' || s === '入金済' || s === '取り下げ' || s === '失注';
}
// 新規登録しようとしている案件が、既存の進行中案件と二重の可能性があるか。
// 疑いがあれば相手の case id を返す（登録は止めず、フラグを立てて人が確認できるようにする）。
function findDupSuspect_(p, received) {
  try {
    var cands = fetchCandidateCases_(p);
    if (!cands.length) return '';
    var limitMs = DUP_LOOKBACK_DAYS_() * 24 * 60 * 60 * 1000;
    var baseAt = received ? new Date(received + 'T00:00:00+09:00').getTime() : Date.now();
    var newText = [p.title || '', p.content || ''].join(' ');
    var best = '', bestScore = 0;
    for (var i = 0; i < cands.length; i++) {
      var x = cands[i];
      if (isClosedStatus_(x.status)) continue;                    // 終了案件は対象外
      if (x.received_date) {
        var d = new Date(x.received_date + 'T00:00:00+09:00').getTime();
        if (isNaN(d) || Math.abs(baseAt - d) > limitMs) continue; // 期間外は対象外
      }
      var oldText = [x.estimate_name || '', x.content || ''].join(' ');
      var score = textSimilarity_(newText, oldText);
      // 同じ種別なら少し寄せる（同劇場・同種別の同時進行は二重の可能性が高い）
      if (p.category && x.category && normalizeCategory_(p.category) === x.category) score += 0.10;
      if (score > bestScore) { bestScore = score; best = String(x.id); }
    }
    if (best && bestScore >= DUP_SIM_THRESHOLD_()) {
      Logger.log('二重登録の可能性: 類似度' + bestScore.toFixed(2) + ' → 既存id=' + best);
      return best;
    }
  } catch (e) { Logger.log('二重判定エラー: ' + e); }
  return '';
}

// ===== Supabase: 新規INSERT =====
function insertCase_(f) {
  var key = cfg_('SUPABASE_SERVICE_ROLE_KEY');
  if (!key) { Logger.log('SUPABASE_SERVICE_ROLE_KEY未設定'); return; }
  // メール本文は社内メモ(memo)へ。客先向けの「内容(content)」はAIが社内事情を除いて要約
  var mailText = f.content || null;
  var summary = summarizeForCustomer_(mailText, '', '');
  // AIが自動登録したものと分かるよう、社内メモ先頭にタグを付ける（内容への要約時はこのタグは含めない）
  var today = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');
  var memoText = '【AI自動登録 ' + today + '】' + (mailText ? '\n' + mailText : '');
  if (f.estimate_amount) memoText += '\n\n【見積書の読み取り ' + today + '】\n見積書を読み、見積り金額 ' + Number(normalizeAmount_(f.estimate_amount)).toLocaleString() + '円（税抜）を入れました' + (f.quote_file ? '（' + f.quote_file + '）' : '');
  if (f.dup_suspect_id) memoText = '【⚠️二重登録の可能性あり（既存 id=' + f.dup_suspect_id + '）】\n' + memoText;
  var body = {
    company: f.company, theater: f.theater, received_date: f.received_date || null,
    tc_person: f.tc_person || null, r_person: f.r_person || null,
    category: f.category || null,
    memo: memoText,
    content: summary || null,
    last_update_source: 'auto'  // AI・メール自動登録（LINE通知を「自動登録」にするため）
  };
  // 二重登録の疑い（アプリで「⚠️二重の可能性」表示・LINE通知にも出す）
  if (f.dup_suspect_id) body.dup_suspect_id = f.dup_suspect_id;
  if (f.urgent) body.urgent = true;   // 件名に【緊急】
  if (f.by) body.last_update_by = f.by;   // LINE の「新規登録（客先 or 菱熱）」
  if (f.sender_kind) body.sender_kind = f.sender_kind;   // だれから来た話か（初動報告が要るかを決める）
  // 添付見積書のOCR結果があれば書き込む（空はnullでスキップ）
  if (f.estimate_name) body.estimate_name = f.estimate_name;
  if (f.estimate_amount) body.estimate_amount = normalizeAmount_(f.estimate_amount);
  if (f.quote_date) body.quote_date = f.quote_date;
  else if (f.estimate_amount) body.quote_date = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');   // 見積書に日付が無い時は、読んだ日（＝メールの日）を見積り提出日に（2026-12-14 調査なしの見積りも提出済にする）
  // メール本文に日付が出ていれば、日程の項目にも正しく記入
  if (f.survey_date) body.survey_date = f.survey_date;
  if (f.work_start_date) body.work_start_date = f.work_start_date;
  if (f.work_end_date) body.work_end_date = f.work_end_date;
  // 案件名（どこでどうなった・短く）。cases.title の列がまだ無い DB では、案件名なしで入れ直す
  if (f.title) body.title = String(f.title).slice(0, 30);
  var res = UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/cases', {
    method: 'post', contentType: 'application/json',
    headers: { apikey: key, Authorization: 'Bearer ' + key, Prefer: 'return=representation' },
    payload: JSON.stringify(body), muteHttpExceptions: true
  });
  // まだ無い列（SQL の前）は外して入れ直す
  for (var tries = 0; tries < 4 && res.getResponseCode() >= 300; tries++) {
    var missing = ['last_update_by', 'sender_kind', 'urgent', 'title'].filter(function (k) { return body[k] && res.getContentText().indexOf(k) !== -1; })[0];
    if (!missing) break;
    delete body[missing];
    res = UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/cases', {
      method: 'post', contentType: 'application/json',
      headers: { apikey: key, Authorization: 'Bearer ' + key, Prefer: 'return=representation' },
      payload: JSON.stringify(body), muteHttpExceptions: true
    });
  }
  if (res.getResponseCode() >= 300) { Logger.log('INSERT失敗: ' + res.getContentText()); return ''; }
  Logger.log('新規登録: ' + f.theater + ' / ' + String(f.content || '').slice(0, 30));
  // 登録した案件のid（このやり取りに返信が来たら、この案件の更新として扱うために覚える）
  try { var rows = JSON.parse(res.getContentText()); return (rows && rows[0] && rows[0].id) ? String(rows[0].id) : ''; }
  catch (e) { return ''; }
}

// ===== Supabase: 進捗UPDATE（該当案件に日付/内容を反映） =====
// tag（任意）: 社内メモに付ける印。既定は「AI自動更新」（メール）。LINE・Plaud は「LINE自動更新」「Plaud自動更新」
function updateCase_(matched, prog, summary, quote, tag, opts) {
  var key = cfg_('SUPABASE_SERVICE_ROLE_KEY');
  if (!key) return;
  opts = opts || {};
  var patch = {};
  if (opts.urgent && !matched.urgent) patch.urgent = true;   // 件名に【緊急】
  // LINE・Plaud の記録は「社内アドバイス(advice_note)」へ（AI の要約はしない＝「内容」に入らない・LINE 通知もしない。2026-11-19）
  //   メールは今までどおり「社内メモ(memo)」へ（サーバーが要約して「内容」へ）
  var conv = /^(LINE|Plaud)/.test(String(tag || ''));
  var noteField = conv ? 'advice_note' : 'memo';
  // 日付は「まだ空」の項目に記入（既存値は上書きしない＝手動入力を尊重）
  // LINE・Plaud の話からは日付を入れない（客先にメールで伝えた日付だけを入れる。勘違いの日程が客先への案内や作業申請書に進まないように。2026-11-30）
  if (!conv) {
    if (prog.survey_date && !matched.survey_date) patch.survey_date = prog.survey_date;
    if (prog.quote_date && !matched.quote_date) patch.quote_date = prog.quote_date;
    // 受注: 見積りを出した案件に、注文・依頼が来た（2026-12-14 小山さん）。受注日の列が無い時（SETUP_ORDER.sql の前）は入れない
    if (prog.order_date && ('order_date' in matched) && !matched.order_date && (matched.quote_date || patch.quote_date || matched.estimate_amount)) patch.order_date = prog.order_date;
    if (prog.work_start_date && !matched.work_start_date) patch.work_start_date = prog.work_start_date;
    if (prog.work_end_date && !matched.work_end_date) patch.work_end_date = prog.work_end_date;
  }
  // 添付の見積書（菱熱工業が出したもの・税抜）は、最新の見積書で上書きする。前の金額は社内メモに残す
  var quoteNote = '';
  if (quote) {
    var newAmt = normalizeAmount_(quote.estimate_amount);
    var oldAmt = (matched.estimate_amount === null || matched.estimate_amount === undefined || matched.estimate_amount === '') ? null : Number(matched.estimate_amount);
    if (newAmt && newAmt !== oldAmt) {
      patch.estimate_amount = newAmt;
      quoteNote = oldAmt ? '見積書を読み、見積り金額を ' + oldAmt.toLocaleString() + '円 → ' + newAmt.toLocaleString() + '円（税抜）にしました'
                         : '見積書を読み、見積り金額 ' + newAmt.toLocaleString() + '円（税抜）を入れました';
      quoteNote += '（' + [quote.file, quote.quote_date].filter(function (x) { return x; }).join('・') + '）';
    }
    if (quote.estimate_name && quote.estimate_name !== matched.estimate_name) patch.estimate_name = quote.estimate_name;
    if (quote.quote_date && quote.quote_date !== matched.quote_date) patch.quote_date = quote.quote_date;
    else if (!quote.quote_date && !matched.quote_date && newAmt) patch.quote_date = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');   // 日付が読めない時は読んだ日（2026-12-14）
  }
  // 進捗メモは「社内メモ(memo)」へ追記する（客先向けの「内容」へはサーバ側のAI要約が反映）。
  // 「最新の新しい進展だけ」を追記（全履歴の再要約はしない＝prog.noteのみ）。
  // 重複防止: 既に社内メモ or 顧客メモに同/類似の内容があれば追記しない（顧客メモと同内容が
  //   メールでも来た場合の二重記入を自動スキップ）。体裁は「空行＋[進捗 日付]＋改行＋本文」。
  var note = (prog.note || '').trim();
  if (note && isDuplicateNote_(matched.customer_memo, note)) {
    Logger.log('顧客メモと重複のため追記せず: id=' + matched.id);
  } else if (note && !isDuplicateNote_(matched[noteField], note) && !(noteField === 'advice_note' && isDuplicateNote_(matched.memo, note))) {
    var today = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');
    var base = reformatProgress_(String(matched[noteField] || '')); // 既存の詰まった進捗も読みやすく再整形
    // AIが自動更新したものと分かるようタグを付ける（内容への要約時はこのタグは含めない）
    var block = '【' + (tag || 'AI自動更新') + ' ' + today + '】\n' + note;
    patch[noteField] = base ? (base + '\n\n' + block) : block;
  } else if (note) {
    Logger.log('社内メモと重複のため追記せず: id=' + matched.id);
  }
  if (quoteNote) {
    var qd = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');
    var baseMemo = patch.memo || reformatProgress_(String(matched.memo || ''));
    patch.memo = (baseMemo ? baseMemo + '\n\n' : '') + '【見積書の読み取り ' + qd + '】\n' + quoteNote;
  }
  if (!Object.keys(patch).length) { Logger.log('更新項目なし: id=' + matched.id); return; }
  patch.last_update_source = 'auto';  // AI・メール自動更新（LINE通知を「自動更新」にするため）
  patch.last_update_by = opts.by || (conv ? 'mail:ryonetsu' : '');   // 今回のメールの差出人（LINE の「自動更新（客先 or 菱熱）」）
  var res = UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/cases?id=eq.' + encodeURIComponent(matched.id), {
    method: 'patch', contentType: 'application/json',
    headers: { apikey: key, Authorization: 'Bearer ' + key, Prefer: 'return=minimal' },
    payload: JSON.stringify(patch), muteHttpExceptions: true
  });
  for (var t2 = 0; t2 < 2 && res.getResponseCode() >= 300; t2++) {   // まだ無い列（SQL の前）は外して入れ直す
    var miss = ['last_update_by', 'urgent'].filter(function (k) { return k in patch && res.getContentText().indexOf(k) !== -1; })[0];
    if (!miss) break;
    delete patch[miss];
    res = UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/cases?id=eq.' + encodeURIComponent(matched.id), {
      method: 'patch', contentType: 'application/json',
      headers: { apikey: key, Authorization: 'Bearer ' + key, Prefer: 'return=minimal' },
      payload: JSON.stringify(patch), muteHttpExceptions: true
    });
  }
  if (res.getResponseCode() >= 300) Logger.log('UPDATE失敗: ' + res.getContentText());
  else Logger.log('進捗更新: id=' + matched.id + ' 項目=' + Object.keys(patch).join(','));
}

// ===== 社内メモ → 客先向け「内容」要約 =====
// 社内メモ(delta)を、客先に見せてよい「内容」向けに要約する。
// 除外: 下請け/協力会社(パートナー)名・金額/費用感・作業の難易度・社内の判断過程 等。
// 重複回避: 既存の内容(currentContent)・顧客メモ(customerMemo)にある事柄は繰り返さない。
// 共有すべき客先向け情報が無ければ空文字（＝内容へ書かない）。
function summarizeForCustomer_(delta, currentContent, customerMemo) {
  var apiKey = cfg_('ANTHROPIC_API_KEY');
  delta = String(delta || '').trim();
  if (!apiKey || !delta) return '';
  var sys = [
    'あなたは菱熱工業（シネコン設備の保守/工事）の案件アシスタントです。',
    '社内メモの内容を、客先（映画館）にそのまま見せる「内容」欄向けの短い文章に要約します。',
    '',
    '【最重要】あなたの出力は、客先がそのまま読むテキストです。',
    '前置き・理由・判定・分類・注釈など、要約本文以外は一切書かないでください。',
    '',
    '絶対に書いてはいけないこと（客先に見せない社内事情）:',
    '- 下請け・協力会社・パートナー企業・別業者の社名/選定/担当者/連絡先。',
    '- 金額・費用・原価・粗利・費用感（高い/安い等）。',
    '- 作業の難易度・大変さ・応急処置の技術的検討・社内での判断過程や検討理由。',
    '- 菱熱の社内メンバー名。',
    '',
    '出力ルール:',
    '- 客先が知りたい「案件の状況・進捗・次の予定・依頼事項」だけを、事実ベースで簡潔に。',
    '- 既存の「内容」「顧客メモ」に既にある事柄は繰り返さない（重複禁止）。',
    '- 客先に共有できる新情報が無い場合（社内事情のみ・重複のみ）は、要約文の代わりに半角で NONE とだけ返す。',
    '  理由や補足は一切書かない。「NONE」と要約文を混ぜない（共有できないなら NONE だけ）。',
    '',
    '文体ルール（管理ツールの記録欄なので厳守）:',
    '- 書き言葉で書く。「です・ます」の話し言葉にしない。常体（〜した／〜予定／体言止め）で簡潔に。',
    '- 「お見積り」「ご連絡」等の丁寧語・依頼調にしない（「見積」「連絡」等）。',
    '- 見やすさ優先。状況・予定・確認事項など項目が複数あるときは箇条書き（各行「・」始まり）にする。',
    '- 1項目なら1行。だらだら長い1文にしない。',
    '',
    '悪い例（絶対NG）: 「(なし) 理由：社内メモは別業者の選定と応急処置の検討で…」',
    '悪い例（話し言葉NG）: 「シアター3の空調を点検し、部品交換のお見積りを提出予定です。」',
    '良い例（書き言葉・1項目）: 「シアター3空調を点検。部品交換の見積を提出予定。」',
    '良い例（書き言葉・複数）: 「・シアター3空調の点検を実施\n・部品交換の見積を今週提出予定\n・調査日は要調整」',
    '',
    '答えは JSON だけ: {"share": true/false, "text": "客先がそのまま読む本文だけ（日本語）"}。共有する新情報が無ければ share=false・text は空。',
    '考えた過程・確認・言い訳・英語の文は text に絶対に入れない。'
  ].join('\n');
  var user = [
    '# 既存の「内容」（客先も見る。ここに書かれている事は繰り返さない）',
    String(currentContent || '').trim() || '(空)',
    '',
    '# 既存の「顧客メモ」（客先が記入。ここに書かれている事は繰り返さない）',
    String(customerMemo || '').trim() || '(空)',
    '',
    '# 社内メモ（この中から客先に共有してよい部分だけ要約）',
    delta
  ].join('\n');
  // 決まった形（JSON）で受け取る。AI の考え途中の文（「Wait — …」「重複を避けると次のように…」）が客先の「内容」に混ざったため（2026-11-19）
  var j = safeJson_(anthropicText_(apiKey, sys, user, 300, { schema: CM_SUMMARY_SCHEMA }) || '');
  if (!j) { Logger.log('内容の要約: 答えを読めないため書かない'); return ''; }
  var s = String(j.text || '').trim();
  if (!j.share || isNoShareSummary_(s)) return '';
  if (looksLikeAiNote_(s)) { Logger.log('内容の要約: AI の作業メモらしい文のため書かない: ' + s.slice(0, 200)); return ''; }
  return s;
}
var CM_SUMMARY_SCHEMA = { type: 'object', additionalProperties: false, required: ['share', 'text'], properties: { share: { type: 'boolean' }, text: { type: 'string' } } };
// 客先に見せる本文に、AI の考え途中・作業メモが混ざっていないか（混ざっていれば書かない。api/case-created.mjs と同じ決まり）
function looksLikeAiNote_(s) {
  s = String(s || '');
  if (!s.trim()) return false;
  if (/\b(Wait|output|must|should|Let me|I will|I need|Note|summary|However|Actually)\b/i.test(s)) return true;
  if (/重複を避け|次のようになります|要約すると|要約文|出力(は|する|形式|ルール|の形)|既存の?「内容」|「顧客メモ」|社内メモ|共有(する|できる)(新)?情報|NONE/.test(s)) return true;
  var latin = (s.match(/[A-Za-z]/g) || []).length;
  if (latin > 20 && latin / s.replace(/\s/g, '').length > 0.3) return true;
  return false;
}
// 要約結果が「客先に共有なし」を意味するか（内容へ書かない判定・頑丈版）。
// "NONE"を含む／先頭が「なし」系／「該当なし」等 → 共有なし扱い。
function isNoShareSummary_(s) {
  s = String(s || '').trim();
  if (!s) return true;
  if (/NONE/i.test(s)) return true;                         // 半角センチネル
  if (/^[（(]?\s*なし\s*[）)]?/.test(s)) return true;          // 先頭が「なし」「(なし)」等
  if (/^(該当なし|共有(事項|情報)?なし|特になし|共有なし)/.test(s)) return true;
  return false;
}

// ============================================================
//  【一回だけ実行】既存データの移行: 内容/社内メモ を新ルールに書き直す
//  ------------------------------------------------------------
//  旧: 内容(content) にメール取込の作業ログ（社内情報を含みうる）が入っている。
//  新: 社内メモ(memo) = 既存の社内メモ＋既存の内容（＝社内の生ログ）。
//      内容(content) = その社内メモをAIが客先向けに要約（下請け/金額/難易度など除外）。
//
//  ★重要★ 実行前に Supabase の Database Webhook（cases → case-created）を
//          「無効化」してください。有効のままだと1件ごとにLINE通知が飛び、
//          通知枠を消費します（顧客メモ/内容更新の通知が全件分発火するため）。
//          移行が終わったらWebhookを元に戻してください。
//
//  ・GASの6分制限に備え、約5分で自動中断＆再開可能（処理済みIDを記録）。
//    途中で止まったら、もう一度 migrateContentMemo() を実行すれば続きから。
//  ・最初からやり直したい場合は migrateContentMemoReset() を実行。
// ============================================================
function migrateContentMemo() {
  var key = cfg_('SUPABASE_SERVICE_ROLE_KEY');
  var apiKey = cfg_('ANTHROPIC_API_KEY');
  if (!key) { Logger.log('SUPABASE_SERVICE_ROLE_KEY未設定'); return; }
  if (!apiKey) { Logger.log('ANTHROPIC_API_KEY未設定'); return; }
  var props = PropertiesService.getScriptProperties();
  var done = {};
  try { done = JSON.parse(props.getProperty('MIGRATE_MEMO_DONE') || '{}') || {}; } catch (e) {}
  var rows = migrateFetchAll_(key);
  Logger.log('移行対象: 全' + rows.length + '件（済 ' + Object.keys(done).length + '件）');
  var start = Date.now(), BUDGET = 5 * 60 * 1000;
  var processed = 0, skipped = 0, failed = 0;
  for (var i = 0; i < rows.length; i++) {
    if (Date.now() - start > BUDGET) { Logger.log('⏸ 時間切れ・中断。再度 migrateContentMemo() で続きから'); break; }
    var r = rows[i];
    if (done[r.id]) continue;
    var content = String(r.content || '').trim();
    var memo = String(r.memo || '').trim();
    // 新しい社内メモ = 既存社内メモ ＋ 既存内容（内容側の作業ログを社内メモへ集約）
    var parts = [];
    if (memo) parts.push(memo);
    if (content) parts.push(content);
    var newMemo = parts.join('\n\n');
    if (!newMemo) { done[r.id] = 1; skipped++; continue; } // 中身が無い案件は対象外
    var newContent = summarizeForCustomer_(newMemo, '', r.customer_memo);
    var ok = migratePatch_(key, r.id, { memo: newMemo, content: newContent || null });
    if (ok) {
      done[r.id] = 1; processed++;
      props.setProperty('MIGRATE_MEMO_DONE', JSON.stringify(done)); // 1件ごとに保存＝再開に強い
    } else { failed++; Logger.log('✗ 移行失敗 id=' + r.id); }
  }
  var total = Object.keys(done).length;
  Logger.log('✅ 移行 今回:実行' + processed + ' スキップ' + skipped + ' 失敗' + failed +
    ' ／ 累計済 ' + total + '/' + rows.length + (total >= rows.length ? '（全件完了）' : ''));
  if (total >= rows.length) Logger.log('👉 完了しました。Supabaseの Webhook を元に戻してください。');
}
// 移行の進捗をリセット（最初からやり直す時だけ実行）
function migrateContentMemoReset() {
  PropertiesService.getScriptProperties().deleteProperty('MIGRATE_MEMO_DONE');
  Logger.log('移行の進捗記録をクリアしました。');
}
// 全案件を取得（id/content/memo/customer_memo）。1000件超はページング。
function migrateFetchAll_(key) {
  var out = [], from = 0, PAGE = 1000;
  for (var guard = 0; guard < 100; guard++) {
    var res = UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/cases?select=id,content,memo,customer_memo&order=created_at.asc', {
      method: 'get',
      headers: { apikey: key, Authorization: 'Bearer ' + key, Range: from + '-' + (from + PAGE - 1) },
      muteHttpExceptions: true
    });
    if (res.getResponseCode() >= 300) { Logger.log('移行 取得失敗: ' + res.getContentText()); break; }
    var batch = [];
    try { batch = JSON.parse(res.getContentText()) || []; } catch (e) {}
    out = out.concat(batch);
    if (batch.length < PAGE) break;
    from += PAGE;
  }
  return out;
}
function migratePatch_(key, id, patch) {
  var res = UrlFetchApp.fetch(SUPABASE_URL_() + '/rest/v1/cases?id=eq.' + encodeURIComponent(id), {
    method: 'patch', contentType: 'application/json',
    headers: { apikey: key, Authorization: 'Bearer ' + key, Prefer: 'return=minimal' },
    payload: JSON.stringify(patch), muteHttpExceptions: true
  });
  return res.getResponseCode() < 300;
}

// ============================================================
//  【冪等・何度でも安全】内容(content)だけを社内メモ(memo)から作り直す
//  ------------------------------------------------------------
//  migrateContentMemo で社内メモへ生ログを集約した後、要約プロンプトを直した等の理由で
//  「内容」だけを作り直したい時に使う。**社内メモ(memo)は一切変更しない**ので、
//  何度実行しても二重化しない（migrateContentMemo と違い content↔memo の移動をしない）。
//
//  ★実行前に Webhook `case-updated` を必ず無効化（内容のPATCHで通知が飛ぶのを防ぐ）。
//  ・約5分で自動中断＆再開可（処理済みIDを RESUMMARIZE_DONE に記録）。
//  ・やり直しは resummarizeContentReset()。
// ============================================================
function resummarizeContentFromMemo() {
  var key = cfg_('SUPABASE_SERVICE_ROLE_KEY');
  var apiKey = cfg_('ANTHROPIC_API_KEY');
  if (!key) { Logger.log('SUPABASE_SERVICE_ROLE_KEY未設定'); return; }
  if (!apiKey) { Logger.log('ANTHROPIC_API_KEY未設定'); return; }
  var props = PropertiesService.getScriptProperties();
  var done = {};
  try { done = JSON.parse(props.getProperty('RESUMMARIZE_DONE') || '{}') || {}; } catch (e) {}
  var rows = migrateFetchAll_(key);
  Logger.log('内容 再生成 対象: 全' + rows.length + '件（済 ' + Object.keys(done).length + '件）');
  var start = Date.now(), BUDGET = 5 * 60 * 1000;
  var changed = 0, same = 0, empty = 0, failed = 0;
  for (var i = 0; i < rows.length; i++) {
    if (Date.now() - start > BUDGET) { Logger.log('⏸ 時間切れ・中断。再度 resummarizeContentFromMemo() で続きから'); break; }
    var r = rows[i];
    if (done[r.id]) continue;
    var memo = String(r.memo || '').trim();
    var newContent = memo ? summarizeForCustomer_(memo, '', r.customer_memo) : '';
    var cur = String(r.content || '');
    if (String(newContent || '') === cur) { done[r.id] = 1; same++; continue; } // 変化なし＝PATCH不要
    var ok = migratePatch_(key, r.id, { content: newContent || null });
    if (ok) {
      done[r.id] = 1; changed++; if (!newContent) empty++;
      props.setProperty('RESUMMARIZE_DONE', JSON.stringify(done));
    } else { failed++; Logger.log('✗ 内容 再生成 失敗 id=' + r.id); }
  }
  var total = Object.keys(done).length;
  Logger.log('✅ 内容 再生成 今回:更新' + changed + '（うち空' + empty + '） 変化なし' + same + ' 失敗' + failed +
    ' ／ 累計済 ' + total + '/' + rows.length + (total >= rows.length ? '（全件完了）' : ''));
  if (total >= rows.length) Logger.log('👉 完了。Webhook `case-updated` を元のURLに戻してください。');
}
function resummarizeContentReset() {
  PropertiesService.getScriptProperties().deleteProperty('RESUMMARIZE_DONE');
  Logger.log('内容 再生成の進捗記録をクリアしました。');
}

// ===== 添付見積書のAI-OCR =====
// スレッド内の添付（画像/PDF）を走査し、最初に読めた見積書から
// {estimate_name, estimate_amount, quote_date} を返す。見つからなければ null。
// Anthropic API が受け付ける画像MIMEに寄せる（未対応は jpeg 扱い）
function normalizeImageMime_(ct) {
  if (ct.indexOf('png') >= 0) return 'image/png';
  if (ct.indexOf('gif') >= 0) return 'image/gif';
  if (ct.indexOf('webp') >= 0) return 'image/webp';
  return 'image/jpeg';
}
// 1件の添付（画像/PDFブロック）を視覚モデルで読む。見積書でなければ null。
// 金額は「税抜」（アプリの見積り金額は税抜）。税込しか書いていなければ ÷1.1 で税抜にする。
// is_ryonetsu … 見積書を出した会社（発行元）が菱熱工業か。協力会社から菱熱への見積書（原価）は false＝使わない
function ocrQuote_(apiKey, mediaBlock) {
  var sys =
    'あなたは見積書の読み取りアシスタントです。画像/PDFを読み、JSONのみ出力（前後に文章なし）。\n' +
    'これが見積書（御見積書/お見積り/Quotation 等）でなければ is_quote=false。\n' +
    'issuer=見積書を出した会社（発行元。右上などの会社名・社印）。addressee=宛先（「○○御中」）。\n' +
    'is_ryonetsu=発行元が「菱熱工業株式会社（菱熱工業）」の時だけ true。宛先が菱熱工業（協力会社から菱熱工業への見積書）なら false。\n' +
    'amount_excl_tax=税抜の合計金額（小計・税抜合計・本体価格の合計）。amount_incl_tax=税込の合計金額。どちらも数値（円・カンマなし）。無ければ null。\n' +
    'estimate_name=件名/工事名（無ければ主な内容を短く）。theater=対象の劇場名（件名・宛先・工事場所から。分からなければ空文字）。\n' +
    'quote_date=見積書の日付 YYYY-MM-DD（無ければ空文字）。\n' +
    'スキーマ: {"is_quote":bool,"issuer":string,"addressee":string,"is_ryonetsu":bool,"amount_excl_tax":number|null,"amount_incl_tax":number|null,"estimate_name":string,"theater":string,"quote_date":string}';
  var txt = anthropicText_(apiKey, sys,
    [mediaBlock, { type: 'text', text: 'この書類を読み取ってJSONで返してください。' }], 600,
    { model: OCR_MODEL_(), effort: 'low' });
  var j = safeJson_(txt);
  if (!j || j.is_quote === false) return null;
  var ex = normalizeAmount_(j.amount_excl_tax), inc = normalizeAmount_(j.amount_incl_tax);
  var amt = ex || (inc ? Math.round(inc / 1.1) : null);
  return {
    is_quote: true, is_ryonetsu: j.is_ryonetsu === true, issuer: j.issuer || '', theater: j.theater || '',
    estimate_name: j.estimate_name || '', estimate_amount: amt, amount_from: ex ? '税抜' : (inc ? '税込÷1.1' : ''),
    quote_date: /^\d{4}-\d{2}-\d{2}$/.test(String(j.quote_date || '')) ? j.quote_date : ''
  };
}
// 「¥1,234,000」「1,234,000円」等 → 数値。変換できなければ null（送信しない）
function normalizeAmount_(v) {
  if (v === null || v === undefined) return null;
  var s = String(v).replace(/[^0-9.]/g, '');
  if (!s) return null;
  var n = Number(s);
  return isNaN(n) ? null : n;
}

// 進捗メモを読みやすく再整形: 各 [進捗 YYYY-MM-DD] の前に空行、直後に改行を入れる
function reformatProgress_(s) {
  s = String(s || '');
  // 見出しの前後の空白/改行を整える（見出し→改行→本文、見出しの前に空行）
  s = s.replace(/[ \t　]*\n?[ \t　]*(\[進捗\s*\d{4}-\d{2}-\d{2}\])[ \t　]*\n?[ \t　]*/g, '\n\n$1\n');
  s = s.replace(/\n{3,}/g, '\n\n');       // 空行が続きすぎたら1つに
  return s.replace(/^\s+/, '').replace(/\s+$/, '');
}

// ===== 内容の重複判定（似た進捗メモを二重に追記しない） =====
// 全角英数字→半角、記号・空白を落として比較用に正規化
function normalizeText_(s) {
  s = String(s || '').replace(/[Ａ-Ｚａ-ｚ０-９]/g, function (ch) {
    return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0);
  });
  return s.toLowerCase().replace(/[\s　、。．，\.\/\-ー―（）\(\)\[\]「」【】：:；;]/g, '');
}
// 2文字ずつの集合（バイグラム）を作る
function bigrams_(s) {
  var out = {}; var n = 0;
  for (var i = 0; i < s.length - 1; i++) { var g = s.substr(i, 2); if (!out[g]) { out[g] = 1; n++; } }
  return { set: out, count: n };
}
// note が既存 content に「丸ごと含まれる」か「よく似ている(バイグラム8割一致)」なら重複とみなす
function isDuplicateNote_(content, note) {
  var n = normalizeText_(note);
  if (!n) return true;                       // 空 → 追記不要
  var c = normalizeText_(content);
  if (!c) return false;
  if (c.indexOf(n) !== -1) return true;      // 既に丸ごと含む
  if (n.length < 6) return c.indexOf(n) !== -1; // 短文は完全一致のみ重複扱い
  var bg = bigrams_(n);
  if (!bg.count) return false;
  var hit = 0;
  for (var g in bg.set) if (c.indexOf(g) !== -1) hit++;
  return (hit / bg.count) >= 0.8;            // noteのバイグラムの8割が既存内容にある → ほぼ同じ
}

// ===== 共通 =====
// opts（任意）: { model, effort } … 指定すると上位モデルで呼ぶ（判断用・画像/PDFの読み取り）。失敗したら従来のモデルでやり直す。
// user は文字列、または画像/PDFを含むかたまりの配列。
// 何も渡さなければ今までどおり MODEL_()（劇場情報の取り込み等、他の呼び出し元もそのまま動く）
function anthropicText_(apiKey, system, user, maxTokens, opts) {
  opts = opts || {};
  var useModel = opts.model || opts.forceModel || MODEL_();
  var body = { model: useModel, max_tokens: maxTokens || 500, system: system, messages: [{ role: 'user', content: user }] };
  var headers = { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' };
  if (supportsEffort_(useModel)) {
    // 最新のモデルは「考える分」も上限(max_tokens)に数えるので余裕を持たせる。読み取り・要約・判断とも単純なので effort は low
    body.max_tokens = Math.max(body.max_tokens, opts.model ? 4000 : 3000);
    body.output_config = { effort: opts.effort || 'low' };
    if (opts.schema) body.output_config.format = { type: 'json_schema', schema: opts.schema };   // 決まった形（JSON）で答えてもらう
  }
  if (supportsFallback_(useModel)) {
    // 上位モデル: 安全機能で応答を断られた時は、自動で別のモデルに切り替えて答えさせる
    body.fallbacks = 'default';
    headers['anthropic-beta'] = 'server-side-fallback-2026-07-01';
  }
  var res = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
    method: 'post', contentType: 'application/json', headers: headers,
    payload: JSON.stringify(body), muteHttpExceptions: true
  });
  if (res.getResponseCode() >= 300) {
    Logger.log('Anthropic失敗(' + useModel + '): ' + res.getContentText());
    // 判断用の上位モデル → 読み取り用モデル → 以前の Haiku の順にやり直す
    if (opts.model && opts.model !== MODEL_()) {
      Logger.log('読み取り用のモデル(' + MODEL_() + ')でやり直します');
      return anthropicText_(apiKey, system, user, maxTokens);
    }
    if (!opts.forceModel && useModel !== PREV_MODEL) {
      Logger.log('以前のモデル(' + PREV_MODEL + ')でやり直します');
      return anthropicText_(apiKey, system, user, maxTokens, { forceModel: PREV_MODEL });
    }
    return '';
  }
  var data = JSON.parse(res.getContentText());
  if (data.stop_reason === 'refusal') { Logger.log('AIが応答を断りました(' + useModel + ')'); return ''; }
  // 上位モデルは先頭に「考えた内容(thinking)」のブロックが入るので、文章(text)のブロックを探す
  var blocks = data.content || [];
  for (var i = 0; i < blocks.length; i++) if (blocks[i] && blocks[i].type === 'text') return blocks[i].text || '';
  return '';
}
function safeJson_(txt) {
  if (!txt) return null;
  // ```json ... ``` のコードフェンスが付いていても読めるように取り除く
  var t = String(txt).replace(/```[a-zA-Z]*/g, '').replace(/```/g, '');
  var s = t.indexOf('{');
  if (s < 0) return null;
  t = t.slice(s);
  var e = t.lastIndexOf('}');
  if (e >= 0) {
    try { return JSON.parse(t.slice(0, e + 1)); } catch (err) { /* 下で復旧を試す */ }
  }
  // max_tokens 等で途中で切れたJSONを、直前の「閉じた」地点まで戻して復旧する
  var fixed = jsonRepairTruncated_(t);
  if (fixed) return fixed;
  Logger.log('JSON解析失敗(先頭300字): ' + t.slice(0, 300));
  return null;
}
// 途中で切れたJSONの復旧: 後ろから「}」を探し、そこまでで閉じ括弧を補って解析できたら採用する。
// （例: items配列の途中で切れた場合、最後まで完結している要素だけを拾える）
function jsonRepairTruncated_(t) {
  for (var i = t.length - 1; i >= 0; i--) {
    if (t.charAt(i) !== '}') continue;
    var head = t.slice(0, i + 1);
    var closers = jsonMissingClosers_(head);
    if (closers === null) continue;              // 文字列の途中など、切り所として不適
    try { return JSON.parse(head + closers); } catch (err) { /* 次の候補へ */ }
  }
  return null;
}
// 開いたままの括弧を閉じる文字列を返す（文字列リテラルの途中なら null）
function jsonMissingClosers_(t) {
  var stack = [], inStr = false, esc = false;
  for (var i = 0; i < t.length; i++) {
    var c = t.charAt(i);
    if (inStr) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === '{' || c === '[') stack.push(c);
    else if (c === '}' || c === ']') stack.pop();
  }
  if (inStr) return null;
  var out = '';
  for (var k = stack.length - 1; k >= 0; k--) out += (stack[k] === '{') ? '}' : ']';
  return out;
}

// ===== セットアップ補助 =====
function setupTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'importCaseEmails') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('importCaseEmails').timeBased().everyMinutes(5).create();
  Logger.log('importCaseEmails を5分毎に実行するトリガーを作成しました。');
}
// 判断用モデルが使えるかの確認（GASエディタで1回実行 → ログに「OK」と出ればよい）
function testDecideModel() {
  var apiKey = cfg_('ANTHROPIC_API_KEY');
  if (!apiKey) { Logger.log('ANTHROPIC_API_KEY未設定'); return; }
  var t = anthropicText_(apiKey, 'JSONのみ出力。', '{"ok":true} とだけ返してください。', 100, { model: DECIDE_MODEL_(), effort: 'low' });
  var j = safeJson_(t);
  Logger.log('判断用モデル ' + DECIDE_MODEL_() + ': ' + (j && j.ok ? 'OK' : ('応答を確認してください → ' + String(t).slice(0, 200))));
  var t2 = anthropicText_(apiKey, 'JSONのみ出力。', '{"ok":true} とだけ返してください。', 100);
  var j2 = safeJson_(t2);
  Logger.log('読み取り用モデル ' + MODEL_() + ': ' + (j2 && j2.ok ? 'OK' : ('応答を確認してください → ' + String(t2).slice(0, 200))));
}
function testConnections() {
  var n = GmailApp.search('label:' + SRC_LABEL + ' -label:' + DONE_LABEL + ' newer_than:2d').length;
  Logger.log('Gmail「' + SRC_LABEL + '」未処理: ' + n + '件');
  // つながったかどうかを分かりやすく（以前は劇場名の完全一致で数えていたため、0件でも接続は正常だった）
  var latest = queryCases_('id=not.is.null');
  Logger.log('Supabase接続: ' + (latest.length ? ('OK（最新の案件を ' + latest.length + ' 件読めました）') : '案件を読めませんでした（上に「候補取得失敗」が出ていれば接続の問題）'));
  Logger.log('ANTHROPIC_API_KEY: ' + (cfg_('ANTHROPIC_API_KEY') ? 'あり' : 'なし') +
    ' / SUPABASE_SERVICE_ROLE_KEY: ' + (cfg_('SUPABASE_SERVICE_ROLE_KEY') ? 'あり' : 'なし'));
}
