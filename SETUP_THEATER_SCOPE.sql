-- 劇場のアカウントは、その劇場の案件だけ見られる（2026-12-03 小山さん）。何度実行しても同じ結果になります。案件は変わらず、通知も出ません。
--  ・客先アカウント（customer_accounts）に劇場が入っているアカウント（例: hibiya@tohocinemas.co.jp → TOHOシネマズ 日比谷）は、その劇場の案件だけ
--  ・劇場が入っていないアカウント（本社の人など）は、今まで通りその会社の全部の案件
--  ・あわせて: 種別「タスク」が「メモ」になったので、客先に見せない種別に「メモ」も入れる（前は「タスク」だけだった）
--  ・菱熱（@ryonetsu.com）は今まで通り全部

-- ログインしている客先の劇場（客先アカウントに劇場が入っていれば、その劇場。無ければ null＝会社の全部）
create or replace function public.customer_theater()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select nullif(trim(a.theater), '')
  from public.customer_accounts a
  where lower(a.email) = lower(coalesce(auth.email(), '')) and coalesce(trim(a.theater), '') <> ''
  limit 1;
$$;
revoke all on function public.customer_theater() from public;
grant execute on function public.customer_theater() to authenticated;

drop policy if exists "cases_select" on public.cases;
create policy "cases_select" on public.cases for select to authenticated
  using (public.is_privileged() or (company = public.customer_company() and coalesce(category, '') not in ('タスク', 'メモ')
    and (public.customer_theater() is null or theater = public.customer_theater())));

drop policy if exists "cases_update" on public.cases;
create policy "cases_update" on public.cases for update to authenticated
  using (public.is_privileged() or (company = public.customer_company() and coalesce(category, '') not in ('タスク', 'メモ')
    and (public.customer_theater() is null or theater = public.customer_theater())))
  with check (public.is_privileged() or (company = public.customer_company() and coalesce(category, '') not in ('タスク', 'メモ')
    and (public.customer_theater() is null or theater = public.customer_theater())));

-- 🔔 ベル（案件の通知）も、見られる案件だけ付けられる
drop policy if exists "case_watchers_insert" on public.case_watchers;
create policy "case_watchers_insert" on public.case_watchers for insert to authenticated
  with check (public.is_privileged() or (email = lower(coalesce(auth.email(), ''))
    and exists (select 1 from public.cases c where c.id::text = case_id and c.company = public.customer_company()
      and (public.customer_theater() is null or c.theater = public.customer_theater()))));

-- 確かめ（1行）
select
  (select count(*) from pg_proc where proname = 'customer_theater') as "劇場を調べるしくみ（1 ならOK）",
  (select count(*) from pg_policies where tablename = 'cases' and policyname in ('cases_select', 'cases_update')) as "案件の決まり（2 ならOK）",
  (select count(*) from public.customer_accounts where coalesce(trim(theater), '') <> '') as "劇場だけ見るアカウント",
  (select count(*) from public.customer_accounts where coalesce(trim(theater), '') = '') as "会社の全部を見るアカウント（本社など）";
