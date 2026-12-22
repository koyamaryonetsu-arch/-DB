-- 重複した案件の統合（2026-12-23 小山さん）。何度実行しても同じ結果になります。今ある案件は変わらず、通知も出ません。
--  ・merge_cases(統合元, 統合先, 名前): 統合元を統合先に吸収する。菱熱の人だけ。途中で失敗したら、何も変わらない
--      内容・社内メモ・顧客メモ・社内アドバイス: 統合先の文の下に「統合元の情報」として足す（情報として残すだけ。ステータスの「保留」「経過観察」などの判定には使わない）
--      日付・見積りなど: 統合先が空の所だけ、統合元で埋める。両方に入っている時は統合先を残す（統合元の値は社内メモの「統合元の情報」に書く）
--      タスク・支払い状況・書類・通知メールの記録・予定表など: 統合先に移す
--      LINE・客先へのメール・AI の要約: しない（last_update_source='merge' をアプリの API が見て止める。統合元の送る前の予定も止める）
--  ・case_merges: 統合の記録と、統合元の控え（丸ごと）。あとから来た返信メール・前の LINE のリンクを、統合先につなぐのにも使う

begin;
create table if not exists public.case_merges (
  src_id     text primary key,          -- 統合元（消えた案件）
  dst_id     text not null,             -- 統合先
  company    text not null default '',
  src_no     integer,
  src_row    jsonb not null,            -- 統合元の控え（丸ごと）
  dst_before jsonb not null,            -- 統合する前の統合先
  moved      jsonb not null default '{}'::jsonb,   -- 移した書類など（表 → id の並び。元に戻す時に使う）
  merged_by  text not null default '',
  merged_at  timestamptz not null default now()
);
alter table public.case_merges enable row level security;
drop policy if exists "case_merges_ryo_read" on public.case_merges;
create policy "case_merges_ryo_read" on public.case_merges for select to authenticated using (public.is_privileged());
create index if not exists case_merges_dst on public.case_merges (dst_id);

-- 「統合元の情報」を除いた、その案件の文だけ（ステータスの判定用）
create or replace function public.case_own_text(t text)
returns text
language sql
immutable
as $$ select regexp_replace(coalesce(t, ''), '【統合元の情報 ここから】.*?【統合元の情報 ここまで】', '', 'g') $$;

-- 「保留」の印: 統合元の情報は見ない
alter table public.cases drop column if exists hold_flag;
alter table public.cases add column hold_flag boolean generated always as (
  (public.case_own_text(memo) ~ '保留' and public.case_own_text(memo) !~ '保留(しない|しません|解除|中止|終了|不要|なし|無し)')
  or (public.case_own_text(content) ~ '保留' and public.case_own_text(content) !~ '保留(しない|しません|解除|中止|終了|不要|なし|無し)')
) stored;

-- 内容の言葉（観察・仕様検討中）: 統合元の情報は見ない（SETUP_KW_STATUS.sql と同じ決まりで、文の取り出しだけ変える）
create or replace function public.cases_kw_status()
returns trigger
language plpgsql
as $$
declare
  o text; n text; added text := ''; appended boolean := false; k text := ''; moved boolean; om text; nm text; hold_re text := '保留(しない|しません|解除|中止|終了|不要|なし|無し)';
begin
  if tg_op = 'INSERT' then new.kw_status := public.case_kw_of(public.case_own_text(new.content)); return new; end if;
  new.kw_status := coalesce(old.kw_status, '');
  o := btrim(replace(public.case_own_text(old.content), E'\r', ''), E' \n\t　'); n := btrim(replace(public.case_own_text(new.content), E'\r', ''), E' \n\t　');
  om := public.case_own_text(old.memo); nm := public.case_own_text(new.memo);
  if o <> n then
    appended := o <> '' and left(n, length(o)) = o;
    if appended then added := substr(n, length(o) + 1);
    else
      select coalesce(string_agg(l, E'\n' order by i), '') into added
        from unnest(string_to_array(n, E'\n')) with ordinality as a(l, i) where btrim(l) <> '' and not (l = any (string_to_array(o, E'\n')));
    end if;
    k := public.case_kw_of(added);
  end if;
  moved := (new.survey_date is distinct from old.survey_date and new.survey_date is not null)
    or (new.quote_date is distinct from old.quote_date and new.quote_date is not null)
    or (new.estimate_amount is distinct from old.estimate_amount and new.estimate_amount is not null)
    or (new.order_date is distinct from old.order_date and new.order_date is not null)
    or (new.work_start_date is distinct from old.work_start_date and new.work_start_date is not null)
    or (new.work_end_date is distinct from old.work_end_date and new.work_end_date is not null)
    or (new.invoice_date is distinct from old.invoice_date and new.invoice_date is not null)
    or (new.survey_adjusting and not coalesce(old.survey_adjusting, false)) or (new.schedule_adjusting and not coalesce(old.schedule_adjusting, false))
    or (nm ~ '保留' and nm !~ hold_re and not (om ~ '保留' and om !~ hold_re));
  if k <> '' then new.kw_status := k;
  elsif moved or (appended and btrim(added, E' \n\t　') <> '') or (o <> n and public.case_kw_of(n) = '') then new.kw_status := '';
  end if;
  if coalesce(new.status_override, '') <> '' and new.status_override not in ('取り下げ', '失注') and new.status_override is not distinct from old.status_override
     and (k <> '' or (new.estimate_amount is distinct from old.estimate_amount and new.estimate_amount is not null)
       or (new.status_override in ('観察', '仕様検討中') and appended and btrim(added, E' \n\t　') <> '')) then
    new.status_override := null;
  end if;
  return new;
end;
$$;

-- 統合した案件が、ほかの人の古い画面からの保存で生き返らないようにする
create or replace function public.cases_block_merged()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (select 1 from public.case_merges m where m.src_id = new.id::text) then return null; end if;
  return new;
end;
$$;
drop trigger if exists aa_cases_block_merged on public.cases;
create trigger aa_cases_block_merged before insert on public.cases for each row execute function public.cases_block_merged();

-- 統合先の文の下に、統合元の文を足す（前に統合した情報の印は、二重にならないように書き換える）
create or replace function public.case_merge_text(base text, extra text, head text)
returns text
language sql
immutable
as $$
  select case when btrim(coalesce(extra, ''), E' \r\n\t　') = '' then base else
    case when btrim(coalesce(base, ''), E' \r\n\t　') = '' then '' else rtrim(base, E' \r\n\t　') || E'\n\n' end
    || '【統合元の情報 ここから】' || head || E'\n'
    || btrim(replace(replace(extra, '【統合元の情報 ここから】', '［前に統合した情報］'), '【統合元の情報 ここまで】', ''), E' \r\n\t　') || E'\n【統合元の情報 ここまで】' end
$$;

create or replace function public.merge_cases(p_src text, p_dst text, p_by text default '')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  s jsonb; d jsonb; p jsonb := '{}'::jsonb; head text; info text; sets text; r record; ids jsonb; moved jsonb := '{}'::jsonb; memo_only boolean;
  empty_ boolean; k text;
begin
  if not public.is_privileged() then raise exception '統合できるのは、菱熱工業の人だけです'; end if;
  if p_src is null or p_dst is null or p_src = p_dst then raise exception '統合する2つの案件を選んでください'; end if;
  perform 1 from public.cases c where c.id::text in (p_src, p_dst) order by c.id::text for update;
  select to_jsonb(c) into s from public.cases c where c.id::text = p_src;
  select to_jsonb(c) into d from public.cases c where c.id::text = p_dst;
  if s is null or d is null then raise exception '案件が見つかりません（ほかの人が消したか、統合したかもしれません）。画面を読み込み直してください'; end if;
  if coalesce(s ->> 'company', '') <> coalesce(d ->> 'company', '') then raise exception '会社が違う案件とは統合できません'; end if;

  head := 'No.' || coalesce(lpad(s ->> 'case_no', 4, '0'), '----') || '（' || to_char(now() at time zone 'Asia/Tokyo', 'YYYY-MM-DD') || ' に統合）';
  memo_only := coalesce(s ->> 'category', '') in ('メモ', 'タスク') and coalesce(d ->> 'category', '') not in ('メモ', 'タスク');   -- 客先に見せていない案件の内容は、社内メモへ

  -- 統合元の値（社内メモに書く）
  select string_agg(l || ': ' || v, ' ／ ' order by o) into info from (values
    (1, '劇場', case when s ->> 'theater' is distinct from d ->> 'theater' then s ->> 'theater' end), (2, '受付日', s ->> 'received_date'), (3, '案件名', s ->> 'title'), (4, '種別', s ->> 'category'),
    (5, '客先担当者', s ->> 'tc_person'), (6, 'R担当', s ->> 'r_person'), (7, '調査日', s ->> 'survey_date'), (8, '見積り名', s ->> 'estimate_name'), (9, '見積り金額', s ->> 'estimate_amount'),
    (10, '見積り提出日', s ->> 'quote_date'), (11, '決裁番号', s ->> 'cert_number'), (12, '受注日', s ->> 'order_date'), (13, '作業開始日', s ->> 'work_start_date'), (14, '作業完了日', s ->> 'work_end_date'),
    (15, '請求書発行日', s ->> 'invoice_date'), (16, '入金日', s ->> 'payment_date'), (17, '手で選んだステータス', s ->> 'status_override')) as t(o, l, v) where coalesce(btrim(v), '') <> '';
  if memo_only and coalesce(btrim(s ->> 'content'), '') <> '' then info := coalesce(info, '') || E'\n内容: ' || (s ->> 'content'); end if;

  p := p || jsonb_build_object(
    'content', case when memo_only then d ->> 'content' else public.case_merge_text(d ->> 'content', s ->> 'content', head) end,
    'memo', public.case_merge_text(d ->> 'memo', concat_ws(E'\n', info, nullif(btrim(s ->> 'memo'), '')), head),
    'advice_note', public.case_merge_text(d ->> 'advice_note', s ->> 'advice_note', head),
    'customer_memo', public.case_merge_text(d ->> 'customer_memo', s ->> 'customer_memo', head),
    'last_update_source', 'merge');

  -- 空の所だけ埋める。ひとまとまりの物（見積り・作業日・請求など）は、まとまりごと空の時だけ
  for r in select * from (values
      (array['survey_date'], array['survey_date', 'survey_time']), (array['estimate_amount', 'quote_date'], array['estimate_name', 'estimate_amount', 'quote_date', 'estimate_rough', 'cert_number']),
      (array['order_date'], array['order_date']), (array['work_start_date', 'work_end_date'], array['work_start_date', 'work_start_time', 'work_end_date', 'work_end_time']),
      (array['invoice_date', 'payment_date'], array['invoice_date', 'payment_date', 'payment_confirmed']), (array['initial_report_at'], array['initial_report_at', 'initial_report_kubun', 'initial_report_by']),
      (array['other_vendor'], array['other_vendor', 'other_amount', 'other_rate']), (array['tc_person'], array['tc_person']), (array['r_person'], array['r_person']), (array['title'], array['title']),
      (array['category'], array['category']), (array['estimate_name'], array['estimate_name']), (array['cert_number'], array['cert_number'])) as g(keys, cols) loop
    empty_ := true; foreach k in array r.keys loop if coalesce(btrim((d || p) ->> k), '') <> '' then empty_ := false; end if; end loop;
    if empty_ and not exists (select 1 from unnest(r.keys) as y(key) where coalesce(btrim(s ->> y.key), '') <> '') then empty_ := false; end if;   -- 統合元にも無い
    if empty_ then foreach k in array r.cols loop
      if coalesce(btrim(s ->> k), '') <> '' then p := p || jsonb_build_object(k, s -> k); end if;
    end loop; end if;
  end loop;
  if p ? 'survey_date' then p := p || '{"survey_adjusting": false}'; end if;
  if p ? 'work_start_date' then p := p || '{"schedule_adjusting": false}'; end if;
  if (s ->> 'urgent')::boolean is true then p := p || '{"urgent": true}'; end if;
  foreach k in array array['tasks', 'purchases'] loop
    if jsonb_typeof(s -> k) = 'array' and jsonb_array_length(s -> k) > 0 then
      p := p || jsonb_build_object(k, (case when jsonb_typeof(d -> k) = 'array' then d -> k else '[]'::jsonb end) || (
        select coalesce(jsonb_agg(x), '[]'::jsonb) from jsonb_array_elements(s -> k) x
         where k <> 'tasks' or not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(d -> k) = 'array' then d -> k else '[]'::jsonb end) y where y ->> 'text' = x ->> 'text')));
    end if;
  end loop;
  if jsonb_typeof(s -> 'allocations') = 'object' and s -> 'allocations' <> '{}'::jsonb and coalesce(d -> 'allocations', '{}'::jsonb) in ('{}'::jsonb, 'null'::jsonb) then p := p || jsonb_build_object('allocations', s -> 'allocations'); end if;
  if d ->> 'dup_suspect_id' = p_src then p := p || '{"dup_suspect_id": null}'; end if;
  if d ? 'new_notified_at' and d ->> 'new_notified_at' is null then p := p || jsonb_build_object('new_notified_at', now()); end if;   -- あとで「新規登録」の LINE を出さない

  -- 送る前の通知は止める（統合元の分だけ）
  if to_regclass('public.pending_notifications') is not null then delete from public.pending_notifications where case_id::text = p_src; end if;
  if to_regclass('public.case_mail_events') is not null then update public.case_mail_events set sent_at = now(), note = '統合したので送らない' where case_id::text = p_src and sent_at is null; end if;

  -- 書類・記録などを統合先へ（case_id を持つ表すべて）
  for r in select c.table_name as t, c.udt_name as u, exists (select 1 from information_schema.columns i where i.table_schema = 'public' and i.table_name = c.table_name and i.column_name = 'id') as has_id
             from information_schema.columns c join information_schema.tables b on b.table_schema = c.table_schema and b.table_name = c.table_name and b.table_type = 'BASE TABLE'
            where c.table_schema = 'public' and c.column_name = 'case_id' and c.table_name not in ('case_watchers', 'case_mail_extra', 'pending_notifications') loop
    if r.has_id then
      execute format('with u as (update public.%I set case_id = $2::%I where case_id::text = $1 returning id) select coalesce(jsonb_agg(id), ''[]''::jsonb) from u', r.t, r.u) into ids using p_src, p_dst;
      if jsonb_array_length(ids) > 0 then moved := moved || jsonb_build_object(r.t, ids); end if;
    else execute format('update public.%I set case_id = $2::%I where case_id::text = $1', r.t, r.u) using p_src, p_dst; end if;
  end loop;
  if to_regclass('public.case_watchers') is not null then
    insert into public.case_watchers (case_id, email) select p_dst, w.email from public.case_watchers w where w.case_id = p_src on conflict do nothing;
    delete from public.case_watchers where case_id = p_src;
  end if;
  if to_regclass('public.case_mail_extra') is not null then
    insert into public.case_mail_extra (case_id, email, name, created_by) select p_dst, e.email, e.name, e.created_by from public.case_mail_extra e where e.case_id = p_src on conflict do nothing;
    delete from public.case_mail_extra where case_id = p_src;
  end if;
  if to_regclass('public.case_intake_pending') is not null then
    update public.case_intake_pending set decided_case_id = p_dst where decided_case_id = p_src;
    update public.case_intake_pending set candidates = replace(candidates::text, p_src, p_dst)::jsonb where status = 'pending' and candidates::text like '%' || p_src || '%';
  end if;

  insert into public.case_merges (src_id, dst_id, company, src_no, src_row, dst_before, moved, merged_by)
    values (p_src, p_dst, coalesce(s ->> 'company', ''), (s ->> 'case_no')::integer, s, d, moved, coalesce(p_by, ''));
  update public.case_merges set dst_id = p_dst where dst_id = p_src;   -- 前に統合元へ統合した案件も、新しい統合先へ
  delete from public.cases where id::text = p_src;

  -- 統合先を1回で直す（ある列だけ）
  select string_agg(format('%I = x.%I', c.column_name, c.column_name), ', ') into sets
    from information_schema.columns c where c.table_schema = 'public' and c.table_name = 'cases' and p ? c.column_name and c.is_generated = 'NEVER';
  execute format('update public.cases t set %s from jsonb_populate_record(null::public.cases, $1) x where t.id::text = $2', sets) using p, p_dst;
  update public.cases set dup_suspect_id = null where dup_suspect_id = p_src;
  return jsonb_build_object('ok', true, 'dst', p_dst, 'filled', (select coalesce(jsonb_agg(key), '[]'::jsonb) from jsonb_each(p) where key not in ('content', 'memo', 'advice_note', 'customer_memo', 'last_update_source', 'new_notified_at', 'dup_suspect_id')), 'moved', moved);
end;
$$;
revoke all on function public.merge_cases(text, text, text) from public;
revoke all on function public.merge_cases(text, text, text) from anon;
grant execute on function public.merge_cases(text, text, text) to authenticated;
commit;

-- 確かめ（結果の表）
select '統合の記録の表' as "項目", (select count(*)::text || ' / 1' from information_schema.tables where table_schema = 'public' and table_name = 'case_merges') as "結果"
union all select '統合する仕組み', (select count(*)::text || ' / 1' from pg_proc where proname = 'merge_cases')
union all select '保留の印がある案件', (select count(*)::text || ' 件' from public.cases where hold_flag)
union all select 'cases の仕組みが動いている', (select count(*) filter (where tgenabled <> 'D')::text || ' / ' || count(*)::text from pg_trigger where tgrelid = 'public.cases'::regclass and not tgisinternal);
