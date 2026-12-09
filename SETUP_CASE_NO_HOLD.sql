-- 案件の通し番号・保留の印（2026-12-09）。何度実行しても同じ結果になります。案件の中身は変わらず、通知も出ません。
--  ・cases.case_no: 会社ごとの通し番号。今ある案件は受付日の順に付ける。新しい案件は登録の時に、その会社の次の番号（あとから古い受付日の案件を入れても、ほかの番号は変わらない）
--    番号を付ける間だけ、cases の仕組み（LINE の通知など）を止めて、終わったら戻す（1つの transaction。途中でエラーなら全部元に戻る）
--  ・cases.hold_flag: 社内用メモか内容に「保留」と書いてある（アプリの決まりと同じ。「保留しない」「保留解除」などは除く）。
--    客先の画面には社内用メモが無いので、この印で「保留」を出す（菱熱は保留・客先は受付、とずれていた）。DB が自動で決める（書き込まない）

begin;

alter table public.cases add column if not exists hold_flag boolean generated always as (
  (coalesce(memo, '') ~ '保留' and coalesce(memo, '') !~ '保留(しない|しません|解除|中止|終了|不要|なし|無し)')
  or (coalesce(content, '') ~ '保留' and coalesce(content, '') !~ '保留(しない|しません|解除|中止|終了|不要|なし|無し)')
) stored;

alter table public.cases add column if not exists case_no integer;

alter table public.cases disable trigger user;
update public.cases c set case_no = x.no
from (
  select s.id, coalesce(m.mx, 0) + row_number() over (partition by s.company order by s.received_date nulls last, s.created_at, s.id) as no
  from public.cases s
  left join (select company, max(case_no) as mx from public.cases group by company) m on m.company is not distinct from s.company
  where s.case_no is null
) x
where c.id = x.id;
alter table public.cases enable trigger user;

create or replace function public.cases_set_case_no()
returns trigger
language plpgsql
as $$
begin
  if new.case_no is null then
    new.case_no := coalesce((select max(case_no) from public.cases where company is not distinct from new.company), 0) + 1;
  end if;
  return new;
end;
$$;
drop trigger if exists cases_set_case_no on public.cases;
create trigger cases_set_case_no before insert on public.cases
  for each row execute function public.cases_set_case_no();

commit;

-- 確かめ（結果の表）
select '番号のある案件' as "項目", (select count(*) filter (where case_no is not null)::text || ' / ' || count(*)::text || ' 件' from public.cases) as "結果"
union all select '会社ごとの最後の番号', (select string_agg(co || ' ' || mx, '・' order by co) from (select coalesce(nullif(company, ''), '会社なし') as co, max(case_no)::text as mx from public.cases group by 1) x)
union all select '保留の印がある案件', (select count(*)::text || ' 件' from public.cases where hold_flag)
union all select 'cases の仕組みが動いている', (select count(*) filter (where tgenabled <> 'D')::text || ' / ' || count(*)::text from pg_trigger where tgrelid = 'public.cases'::regclass and not tgisinternal);
