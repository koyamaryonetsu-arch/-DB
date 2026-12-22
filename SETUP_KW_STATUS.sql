-- 「内容」に書いた言葉でステータスを決める: 観察（様子見・観察中・経過観察・要観察）と 仕様検討中（2026-12-22 小山さん）。何度実行しても同じ結果になります。
--  ・cases.kw_status: 言葉で決まったステータス（'観察' / '仕様検討中' / 空）。DB が決める（アプリ・GAS は書かない）
--      言葉が新しく書かれた → そのステータス（前からある見積り・作業日より先に見る。請求書を発行した案件は「完了」のまま）
--      そのあと、言葉の無い話が内容に足された・調査日・見積り・受注日・作業日などが新しく入った → 空に戻す（日付などから自動で決まる）
--      誤字を直しただけ（書き足しでない・言葉が残っている）なら、そのまま
--  ・手で選んだステータス（取り下げ・失注のほか）も、言葉が新しく書かれた時と、見積り金額が新しく入った時は、自動に戻す
--  ・今ある案件: 見積り・受注・作業がまだの案件だけに付ける。もう入っている案件は、どちらが後か分からないので変えない（下の表に出す）

begin;
alter table public.cases add column if not exists kw_status text not null default '';

-- 文の中で最後に出てくる言葉。「経過観察終了」「様子見は不要」「仕様検討中止」などは数えない
create or replace function public.case_kw_of(t text)
returns text
language sql
immutable
as $$
  select coalesce((
    select case when x.m[1] like '仕様%' then '仕様検討中' else '観察' end
    from regexp_matches(coalesce(t, ''), '((?:様子見|観察中|経過観察|要観察|仕様検討中)(?!止|中?(?:は|が|を|も)?(?:終了|完了|終わ|不要|解除|中止|なし|無し|しない|せず)))', 'g') with ordinality as x(m, n)
    order by x.n desc limit 1), '');
$$;

create or replace function public.cases_kw_status()
returns trigger
language plpgsql
as $$
declare
  o text; n text; added text := ''; appended boolean := false; k text := ''; moved boolean; hold_re text := '保留(しない|しません|解除|中止|終了|不要|なし|無し)';
begin
  if tg_op = 'INSERT' then new.kw_status := public.case_kw_of(new.content); return new; end if;
  new.kw_status := coalesce(old.kw_status, '');
  o := btrim(replace(coalesce(old.content, ''), E'\r', ''), E' \n\t　'); n := btrim(replace(coalesce(new.content, ''), E'\r', ''), E' \n\t　');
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
    or (coalesce(new.memo, '') ~ '保留' and coalesce(new.memo, '') !~ hold_re and not (coalesce(old.memo, '') ~ '保留' and coalesce(old.memo, '') !~ hold_re));
  if k <> '' then new.kw_status := k;
  elsif moved or (appended and btrim(added, E' \n\t　') <> '') or (o <> n and public.case_kw_of(n) = '') then new.kw_status := '';
  end if;
  -- 手で選んだステータスを自動に戻す（同じ保存で選び直した時・取り下げ・失注は、そのまま）
  if coalesce(new.status_override, '') <> '' and new.status_override not in ('取り下げ', '失注') and new.status_override is not distinct from old.status_override
     and (k <> '' or (new.estimate_amount is distinct from old.estimate_amount and new.estimate_amount is not null)
       or (new.status_override in ('観察', '仕様検討中') and appended and btrim(added, E' \n\t　') <> '')) then
    new.status_override := null;
  end if;
  return new;
end;
$$;
drop trigger if exists cases_kw_status on public.cases;

-- 今ある案件（この間だけ cases の仕組みを止める＝LINE・メールの通知は出ない）
alter table public.cases disable trigger user;
update public.cases set kw_status = public.case_kw_of(content)
 where kw_status = '' and public.case_kw_of(content) <> '' and invoice_date is null and quote_date is null and estimate_amount is null and order_date is null
   and work_start_date is null and work_end_date is null and not coalesce(schedule_adjusting, false);
alter table public.cases enable trigger user;
create trigger cases_kw_status before insert or update on public.cases for each row execute function public.cases_kw_status();
commit;

-- 確かめ（結果の表）
select 0 as "順", '仕組み' as "項目", (select count(*)::text || ' / 1' from pg_trigger where tgname = 'cases_kw_status' and tgenabled <> 'D') as "結果"
union all select 1, 'cases の仕組みが動いている', (select count(*) filter (where tgenabled <> 'D')::text || ' / ' || count(*)::text from pg_trigger where tgrelid = 'public.cases'::regclass and not tgisinternal)
union all select 2, '言葉で決まった案件', (select '観察 ' || count(*) filter (where kw_status = '観察')::text || ' 件・仕様検討中 ' || count(*) filter (where kw_status = '仕様検討中')::text || ' 件' from public.cases)
union all select 3, '言葉はあるが、見積り・作業日があるので変えなかった: ' || coalesce(company, '') || '-' || lpad(coalesce(case_no, 0)::text, 4, '0') || ' ' || coalesce(theater, ''),
  public.case_kw_of(content) || '（今は ' || coalesce(nullif(status_override, ''), status, '') || '）' from public.cases
  where kw_status = '' and public.case_kw_of(content) <> '' and invoice_date is null and coalesce(status_override, '') not in ('取り下げ', '失注', '観察')
order by 1, 2;
